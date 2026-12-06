"use strict";

(function () {
  const form = document.querySelector("#cakeOrderForm");
  const submitMessage = document.querySelector("#submitMessage");
  const designReference = document.querySelector("#designReference");

  if (!form || !submitMessage || !designReference) {
    console.error("week9-api.js: the page is missing the form or #submitMessage.");
    return;
  }

  function value(id) {
    return document.querySelector(`#${id}`).value;
  }

  function buildOrder() {
    return {
      customerName: value("customerName"),
      email: value("email"),
      phone: value("phone"),
      pickupDate: value("pickupDate"),
      pickupTime: value("pickupTime"),
      servingSize: value("servingSize"),
      cakeFlavor: value("cakeFlavor"),
      frostingColor: value("frostingColor"),
      borderStyle: value("borderStyle"),
      borderColor: value("borderColor"),
      decorations: value("decorations"),
      decorationColor: value("decorationColor"),
      cakeMessage: value("cakeMessage"),
      designNotes: value("designNotes"),
      designReferenceAttached: designReference.files.length > 0
    };
  }

  function showMessage(text, isError) {
    submitMessage.textContent = text;
    submitMessage.classList.toggle("is-error", isError);
  }

  form.addEventListener("submit", async (event) => {
    if (!form.checkValidity()) return;
    event.preventDefault(); 

    try {
      const response = await fetch("https://ex66j1nqxl.execute-api.us-east-1.amazonaws.com/api/cake-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildOrder())
      });
      const result = await response.json();

      if (result.success) {
        showMessage(
          `${result.message} Order ${result.orderId} - ${result.approvalPath} approval.`,
          false
        );
      } else {
        showMessage(result.message, true);
      }
    } catch (error) {
      showMessage("Could not reach the server. Is it running (npm start)?", true);
    }
  });
})();
