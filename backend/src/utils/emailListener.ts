import Imap from "imap";
import { simpleParser } from "mailparser";
import { Stream } from "stream";
import Quotation from "../models/Quotation.model";
import { sendPOReceivedEmail } from "./mailSender";

const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
const EMAIL_USER = process.env.EMAIL_USER;

if (!EMAIL_USER) {
  throw new Error("EMAIL_USER environment variable is not set.");
}

if (!EMAIL_APP_PASSWORD) {
  throw new Error("EMAIL_APP_PASSWORD environment variable is not set.");
}

const imap = new Imap({
  user: 'temp.aryan.patil@gmail.com',
  password: EMAIL_APP_PASSWORD,
  host: "imap.gmail.com",
  port: 993,
  tls: true,
  tlsOptions: { rejectUnauthorized: false }
});

function normalizeQuotationForUpdate(quotation: any) {
  return {
    ...quotation.toObject(),
    customerId: quotation.customerId?._id || quotation.customerId || null,
    leadId: quotation.leadId?._id || quotation.leadId || null,
    items: quotation.items.map((item: any) => ({
      _id: item._id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.total,
      inventoryId: item.inventoryId?._id || item.inventoryId || null,
    })),
    poReceived: true,
  };
}

function openInbox(cb: (err: any, box: any) => void) {
  imap.openBox("INBOX", false, cb);
}

imap.once("ready", () => {
  console.log("IMAP connected. Opening inbox...");

  openInbox((err) => {
    if (err) throw err;
    console.log("Inbox ready. Waiting for new emails...");

    imap.search(["UNSEEN"], (err, results) => {
      if (!err && results.length > 0) {
        console.log(`Found ${results.length} unseen emails on startup`);
        fetchAndProcess(results);
      }
    });

    imap.on("mail", (numNewMsgs: number) => {
      console.log(`Gmail reports ${numNewMsgs} new messages`);
      imap.search(["UNSEEN"], (err: Error | null, results: number[]) => {
        if (!err && results.length > 0) {
          fetchAndProcess(results);
        }
      });
    });
  });
});

async function fetchAndProcess(uids: number[]) {
  const fetch = imap.fetch(uids, { bodies: "", markSeen: true });

  fetch.on("message", (msg, seqno) => {
    console.log(`Processing message #${seqno}`);

    msg.on("body", (stream: Stream) => {
      simpleParser(stream, async (err, parsed) => {
        if (err) return console.error("Parse error:", err);

        console.log("Subject:", parsed.subject);

        const emailText = parsed.text || "";
        const match = emailText.match(/QUO-\d+-\d+/);

        if (!match) {
          console.log("No quotation number found in email.");
          return;
        }

        const quotationNumber = match[0];
        console.log("Quotation Number extracted:", quotationNumber);

        try {
          const quotation = await Quotation.findOne({ quotationNumber })
            .populate("customerId items.inventoryId")
            .exec();

          if (!quotation) {
            console.error("Quotation not found in DB");
            return;
          }

          const payload = normalizeQuotationForUpdate(quotation);

          Object.assign(quotation, payload);
          await quotation.save();

          console.log(`Updated quotation ${quotationNumber} with poReceived=true`);

        const senderEmail = parsed.from?.value?.[0]?.address;
        if (senderEmail) {
          await sendPOReceivedEmail(senderEmail, quotationNumber);
        } else {
          console.warn("Sender email address not found, PO email not sent.");
        }

        } catch (error: any) {
          console.error("DB error:", error.message);
        }
      });
    });
  });

  fetch.once("error", (err) => console.error("Fetch error:", err));
  fetch.once("end", () => console.log("Done processing new messages."));
}

imap.once("error", (err: Error) => {
  console.error("IMAP error:", err);
});

imap.once("end", () => {
  console.log("IMAP connection ended");
});

imap.connect();
