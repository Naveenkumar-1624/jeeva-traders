import { useState } from "react";
import { MapPin, Phone, MessageCircle, Clock, Send, Store } from "lucide-react";

const WHATSAPP_NUMBER = "919486491495";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const message = `
Hello Jeeva Traders!

Name: ${formData.name}
Phone: ${formData.phone}
Email: ${formData.email}

Enquiry:
${formData.message}
    `;

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="container page-section contact-page">
      <div className="contact-heading">
        <span>WE ARE HERE TO HELP</span>
        <h1>Contact Jeeva Traders</h1>
        <p>
          Have questions about products, wholesale orders or delivery? Contact
          our team. We are happy to help!
        </p>
      </div>

      <div className="contact-layout">
        {/* LEFT SIDE */}
        <section className="contact-info">
          <h2>Get in Touch</h2>
          <p className="contact-description">
            Visit our shop or contact us through phone and WhatsApp.
          </p>

          <div className="contact-info-card">
            <div className="contact-icon">
              <Store size={23} />
            </div>
            <div>
              <h3>Our Shop</h3>
              <p>Jeeva Traders</p>
              <p>ABC Textiles Market, Shop No. 47</p>
              <p>Bargur, Krishnagiri, Tamil Nadu, India</p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">
              <Phone size={23} />
            </div>
            <div>
              <h3>Phone Number</h3>
              <p>+91 94864 91495</p>
              <a href="tel:+919486491495">Call Now</a>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">
              <MessageCircle size={23} />
            </div>
            <div>
              <h3>WhatsApp</h3>
              <p>Send product and order enquiries.</p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">
              <Clock size={23} />
            </div>
            <div>
              <h3>Business Hours</h3>
              <p>Monday – Sunday</p>
              <p>Contact us to confirm today's shop hours.</p>
            </div>
          </div>

          <a
            className="contact-map-link"
            href="https://www.google.com/maps/search/?api=1&query=ABC+Textiles+Market+Bargur+Tamil+Nadu"
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={19} />
            Find Our Shop on Google Maps
          </a>
        </section>

        {/* RIGHT SIDE */}
        <section className="contact-form-card">
          <h2>Send Us an Enquiry</h2>
          <p>Fill in the details below. Your enquiry will open in WhatsApp.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label htmlFor="contact-phone">Phone Number</label>
            <input
              id="contact-phone"
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              title="Enter a valid 10-digit phone number"
              required
            />

            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />

            <label htmlFor="contact-message">Your Message</label>
            <textarea
              id="contact-message"
              name="message"
              placeholder="How can we help you?"
              rows="5"
              value={formData.message}
              onChange={handleChange}
              required
            />

            <button type="submit" className="contact-submit-btn">
              <Send size={18} />
              Send Enquiry on WhatsApp
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
