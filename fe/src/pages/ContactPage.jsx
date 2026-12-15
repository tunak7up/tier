import { Mail, MessageCircle } from "lucide-react";

const discordProfileUrl =
  "https://discord.com/users/1021827479196942376";
const contactEmail = "tunak7up@gmail.com";

export default function ContactPage() {
  return (
    <article className="prose-page">
      <header className="prose-heading">
        <p className="eyebrow">ARK RE:CODE TIER LIST</p>
        <h1>Contact Us</h1>
      </header>

      <section>
        <h2>Questions, Feedback, or Bug Reports</h2>
        <p>
          If you have a question, feedback, or have spotted inaccurate
          information, send us a message on Discord. To help us respond, include
          the relevant page or character and describe the issue in detail.
        </p>
        <p>
          <a
            className="contact-discord-link"
            href={discordProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} aria-hidden="true" /> Contact us on Discord
          </a>
        </p>
        <p>
          <a
            className="contact-discord-link"
            href={`mailto:${contactEmail}`}
          >
            <Mail size={16} aria-hidden="true" /> {contactEmail}
          </a>
        </p>
      </section>
    </article>
  );
}
