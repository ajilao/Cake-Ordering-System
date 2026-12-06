# 🎂 Cake Ordering System

A web-based cake ordering application developed as a collaborative university project. The system allows customers to customize cake orders, select pickup dates and times, and provide design preferences.

This project combines frontend development with cloud-based backend technologies to explore how a digital ordering system can support a customer-facing business process.

## ✨ Features

- **Pickup Scheduling:** Select a pickup date and time with scheduling restrictions.
- **Cake Customization:** Choose frosting, border, and decoration colors.
- **Personalized Messages:** Add a custom message to the cake with a character limit.
- **Design Notes:** Provide additional instructions for the cake design.
- **Design References:** Indicate when a design reference is attached for manager review.
- **Form Validation:** Validate required information and enforce ordering rules.
- **Order Processing:** Send order information to the backend API for validation and database storage.

## 🎥 Project Demo

See the Cake Ordering System in action:

<p align="center">
  <a href="https://youtube.com/shorts/P749c7vIb6s?feature=share">
    <strong>▶️ Watch the Project Demo</strong>
  </a>
</p>

The short video demonstrates the customer order process and order-status lookup. The video is unlisted, so anyone with the link can view it.

### Order Confirmation

After submitting an order, the customer receives an on-screen confirmation.

<p align="center">
  <img src="images/Screenshot%202026-12-06%20152136.png" alt="Cake order confirmation screen" width="700">
</p>

### Order Status

Customers can also look up the status of an existing order.

<p align="center">
  <img src="images/Screenshot%202026-12-06%20152151.png" alt="Cake order status lookup screen" width="700">
</p>

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Page structure and forms |
| CSS | Styling and layout |
| JavaScript | Frontend functionality and validation |
| Node.js | Backend development |
| AWS Lambda | Serverless backend request handling |
| Amazon API Gateway | HTTP API endpoint used by the frontend |
| Amazon DynamoDB | Order data storage |
| AWS SDK for JavaScript | Communication with DynamoDB |

## ☁️ AWS Architecture

The frontend sends order submissions to an Amazon API Gateway endpoint. API Gateway invokes the AWS Lambda backend, which validates the order and writes successful orders to Amazon DynamoDB.

**Request flow:**

```text
Customer
   |
   v
Frontend (HTML, CSS, JavaScript)
   |
   v
Amazon API Gateway
   |
   v
AWS Lambda
   |
   v
Amazon DynamoDB
```

The frontend's API endpoint is currently configured in `frontend/week9-api.js`. The Lambda function is configured to use the DynamoDB table specified by its `TABLE_NAME` environment variable.

## ▶️ Running and Testing

This project was developed using an AWS Academy Learner Lab environment. The live ordering workflow depends on the AWS resources being available and correctly configured.

To test the live submission flow:

1. Start the AWS Academy Learner Lab environment used for the project.
2. Confirm that the API Gateway endpoint is available and connected to the deployed Lambda function.
3. Confirm that the Lambda function has its required `TABLE_NAME` environment variable and permission to access the DynamoDB table.
4. Open the frontend application and submit a test order.

**Important:** The live ordering functionality may be unavailable when the associated AWS Learner Lab resources or session are stopped, expired, or no longer accessible. In that situation, an API or server error may appear. This repository does not include a permanently hosted backend.

The API Gateway URL is configured in the frontend source. If the AWS resources are recreated, that URL and the backend configuration may need to be updated.

## 🔐 Configuration and Security

- Do not commit AWS access keys, secret keys, session tokens, or personal credentials.
- Keep local environment files such as `.env` out of version control.
- The Lambda function expects its DynamoDB table name to be supplied through the `TABLE_NAME` environment variable.
- AWS permissions should be assigned through the Lambda execution role rather than hard-coded credentials.

## 📁 Project Structure

```text
Cake-Ordering-System/
│
├── backend/
│   ├── backend.js
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── app.js
│   ├── index.html
│   ├── styles.css
│   └── week9-api.js
│
└── .gitignore
```

## 👥 Team Members

- Mya Romero
- Rja Qadeer
- Basil Ubeda
- Alyssandra Ilao
- Rios Espiritu

## 🎓 Project Background

Developed as part of a university group project, this application provided an opportunity to apply programming concepts, collaborate on software development, and explore the design of a business-oriented information system.

## 🌱 What We Learned

Through this project, we explored:

- Building interactive web forms.
- Implementing client-side validation.
- Organizing frontend and backend code.
- Connecting a frontend application to a cloud API.
- Using AWS Lambda and DynamoDB in a serverless application.
- Collaborating through a multi-part software project.

---

*Created as a collaborative academic project.*
