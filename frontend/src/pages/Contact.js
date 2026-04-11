import React, { useState } from "react";
import "./Contact.css";

function Contact() {
  const [openIndex, setOpenIndex] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({
    type: "",
    text: "",
  });

  const phoneNumber = "14155238886"; // Twilio sandbox number
  const whatsappMessage =
    "Hello, I would like to know more about GROWWEALTH.";
  const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const faqs = [
    {
      question: "How does GROWWEALTH support better financial decisions?",
      answer:
        "GROWWEALTH helps users understand spending behavior, track important financial patterns, and explore smarter planning decisions through a simple and guided platform experience.",
    },
    {
      question: "Is my financial and personal information protected?",
      answer:
        "Yes. The platform is designed with a privacy-focused approach, secure access practices, and a clean data experience so users can interact with confidence.",
    },
    {
      question: "Can I use the platform for budgeting and investment awareness?",
      answer:
        "Yes. GROWWEALTH is built to support budgeting clarity, spending visibility, and investment-related awareness in a more understandable way.",
    },
    {
      question: "How can I reach the team for support or consultation?",
      answer:
        "You can use the consultation form on this page, connect through email, or contact us using the direct support details provided below.",
    },
  ];

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      setStatus({
        type: "error",
        text: "Please fill in all the fields.",
      });
      return;
    }

    try {
      setLoading(true);
      setStatus({
        type: "",
        text: "",
      });

      const response = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setStatus({
          type: "success",
          text: "Your message was sent successfully to WhatsApp support.",
        });

        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
        });
      } else {
        setStatus({
          type: "error",
          text: data.message || "Failed to send message.",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setStatus({
        type: "error",
        text: "Failed to connect to the server.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-page">
      <div className="contact-hero-bg"></div>

      <div className="contact-wrapper">
        <div className="contact-hero">
          <div className="contact-hero-left">
            <p className="contact-kicker">CONTACT US</p>
            <h1>
              Let’s build
              <span> smarter financial experiences</span>
            </h1>
            <p className="contact-hero-text">
              Whether you have a product question, need support, or want to
              discuss how GROWWEALTH can help users make better financial
              decisions, our team is ready to connect with you.
            </p>

            <div className="contact-highlights">
              <div className="highlight-card">
                <span className="highlight-icon">✉</span>
                <div>
                  <h4>Email Support</h4>
                  <p>support@growwealth.ai</p>
                </div>
              </div>

              <div className="highlight-card">
                <span className="highlight-icon">☎</span>
                <div>
                  <h4>Call Us</h4>
                  <p>+91 98765 43210</p>
                </div>
              </div>

              <div className="highlight-card">
                <span className="highlight-icon">⌚</span>
                <div>
                  <h4>Working Hours</h4>
                  <p>Mon - Sat | 9:00 AM - 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-hero-right">
            <div className="consultation-card">
              <p className="consultation-tag">GET IN TOUCH</p>
              <h3>Request a consultation</h3>
              <p className="consultation-text">
                Share your details and our team will reach out to you with the
                right guidance.
              </p>

              <form className="consultation-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row single">
                  <input
                    type="text"
                    name="subject"
                    placeholder="Subject"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row single">
                  <textarea
                    name="message"
                    placeholder="Tell us how we can help you..."
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="consultation-btn"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>

                {status.text && (
                  <p
                    className={`form-status ${
                      status.type === "success" ? "success" : "error"
                    }`}
                  >
                    {status.text}
                  </p>
                )}
              </form>

              <div className="whatsapp-contact-box">
                <div className="whatsapp-contact-top">
                  <span className="whatsapp-mini-icon">💬</span>
                  <div>
                    <h4>Contact us on WhatsApp</h4>
                    <p>Chat with our team directly for quick assistance.</p>
                  </div>
                </div>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="whatsapp-contact-btn"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="contact-info-strip">
          <div className="info-strip-card">
            <h4>General Inquiries</h4>
            <p>For product information and platform-related questions.</p>
            <a href="mailto:hello@growwealth.ai">hello@growwealth.ai</a>
          </div>

          <div className="info-strip-card">
            <h4>Customer Support</h4>
            <p>For user support, access issues, and assistance requests.</p>
            <a href="mailto:support@growwealth.ai">support@growwealth.ai</a>
          </div>

          <div className="info-strip-card whatsapp-info-card">
            <h4>WhatsApp Support</h4>
            <p>Reach our team faster through WhatsApp for direct support.</p>
            <a href={whatsappLink} target="_blank" rel="noreferrer">
              Start WhatsApp Chat
            </a>
          </div>
        </div>

        <div className="contact-faq-section">
          <div className="faq-left">
            <p className="faq-kicker">HELP DESK</p>
            <h2>Frequently asked questions</h2>
            <p>
              Here are some of the most common questions users ask about
              GROWWEALTH, platform support, and financial guidance.
            </p>
          </div>

          <div className="faq-right">
            {faqs.map((faq, index) => (
              <div
                className={`modern-faq-item ${
                  openIndex === index ? "active" : ""
                }`}
                key={index}
              >
                <button
                  className="modern-faq-question"
                  onClick={() => toggleFaq(index)}
                  type="button"
                >
                  <span>{faq.question}</span>
                  <span className="modern-faq-icon">
                    {openIndex === index ? "−" : "+"}
                  </span>
                </button>

                {openIndex === index && (
                  <div className="modern-faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="contact-cta-box">
          <div className="contact-cta-content">
            <p className="cta-kicker">NEED FASTER HELP?</p>
            <h2>We’re ready to assist you.</h2>
            <p>
              Reach out through email or WhatsApp and our team will respond as
              soon as possible.
            </p>
          </div>

          <div className="contact-cta-action contact-cta-buttons">
            <a href="mailto:support@growwealth.ai" className="cta-email-btn">
              support@growwealth.ai
            </a>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="cta-whatsapp-btn"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;