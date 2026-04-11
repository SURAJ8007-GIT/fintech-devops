import React from "react";
import "./WhatsAppChat.css";

function WhatsAppChat() {
  const phoneNumber = "8807273055"; // replace with your WhatsApp number
  const message = "Hello, I would like to know more about GROWWEALTH.";
  const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <a
      href={whatsappLink}
      className="whatsapp-chat-btn"
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      <span className="whatsapp-icon">💬</span>
      <span className="whatsapp-text">WhatsApp</span>
    </a>
  );
}

export default WhatsAppChat;