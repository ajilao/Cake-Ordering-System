
"use strict";

/**
 * Week 11 Lambda entry point for the Custom Cake Order application.
 * Lambda handler setting: index.handler
 *
 * Keep this file next to backend.js in the deployment package.
 * backend.js remains unchanged and continues to own cake-order validation.
 */

const { processCakeOrder } = require("./backend");
const { randomUUID } = require("node:crypto");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand
} = require("@aws-sdk/lib-dynamodb");

const TABLE_NAME = process.env.TABLE_NAME;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const BASE_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
};

function respond(statusCode, body) {
  return {
    statusCode,
    headers: BASE_HEADERS,
    body: body === undefined ? "" : JSON.stringify(body)
  };
}

function getMethod(event = {}) {
  return (
    event.requestContext?.http?.method ||
    event.httpMethod ||
    ""
  ).toUpperCase();
}

function parseBody(event = {}) {
  if (event.body === undefined || event.body === null || event.body === "") {
    return {};
  }

  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, "base64").toString("utf8")
    : event.body;

  return JSON.parse(raw);
}

exports.handler = async (event = {}) => {
  const method = getMethod(event);

  // CORS preflight request from a browser.
  if (method === "OPTIONS") {
    return respond(204);
  }

  if (!TABLE_NAME) {
    console.error("Missing TABLE_NAME environment variable.");
    return respond(500, {
      success: false,
      message: "Database configuration error."
    });
  }

  try {
    // GET /api/cake-orders/{transactionId}
    if (method === "GET") {
      const transactionId = event.pathParameters?.transactionId;

      if (typeof transactionId !== "string" || !transactionId.trim()) {
        return respond(400, {
          success: false,
          message: "A transaction ID is required."
        });
      }

      const result = await dynamo.send(new GetCommand({
        TableName: TABLE_NAME,
        Key: { transactionId: transactionId.trim() }
      }));

      if (!result.Item) {
        return respond(404, {
          success: false,
          message: "Cake order not found."
        });
      }

      return respond(200, {
        success: true,
        transaction: result.Item
      });
    }

    // POST /api/cake-orders
    if (method === "POST") {
      let order;

      try {
        order = parseBody(event);
      } catch (error) {
        return respond(400, {
          success: false,
          message: "Request body must be valid JSON."
        });
      }

      // Reuse the existing Week 10 validation/business rules.
      const result = processCakeOrder(order);

      if (!result.success) {
        return respond(400, {
          ...result,
          persisted: false
        });
      }

      // Generate the official ID on the server, not from user input.
      const transactionId = `CAKE-${randomUUID()}`;

      const record = {
        transactionId,
        orderId: transactionId,
        submittedAt: new Date().toISOString(),
        status: result.status || "Submitted",
        managerApprovalRequired: result.managerApprovalRequired,
        approvalPath: result.approvalPath,
        order: result.order
      };

      await dynamo.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: record,
        ConditionExpression: "attribute_not_exists(transactionId)"
      }));

      // Only report persisted:true after the DynamoDB write succeeds.
      return respond(200, {
        success: true,
        message: "Cake order saved successfully.",
        transactionId: record.transactionId,
        orderId: record.orderId,
        status: record.status,
        submittedAt: record.submittedAt,
        persisted: true,
        managerApprovalRequired: record.managerApprovalRequired,
        approvalPath: record.approvalPath,
        order: record.order
      });
    }

    return respond(405, {
      success: false,
      message: "Method not allowed. Use GET or POST."
    });
  } catch (error) {
    console.error("Cake order Lambda error:", error);
    return respond(500, {
      success: false,
      message: "An unexpected database or server error occurred."
    });
  }
};
