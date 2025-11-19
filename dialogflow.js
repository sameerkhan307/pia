const dialogflow = require("@google-cloud/dialogflow");
const { WebhookClient, Suggestion } = require("dialogflow-fulfillment");
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 8080;

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || "https://qwjtmgwotmyrhwpctiet.supabase.co";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3anRtZ3dvdG15cmh3cGN0aWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0ODcyODgsImV4cCI6MjA3OTA2MzI4OH0.WyGejuwhkHpU2LSrtbQBAvalNA3O1GLTW-qQ8DsVxhE";
const supabase = createClient(supabaseUrl, supabaseKey);

app.get("/", (req, res) => {
  res.send("Server is running!");
});
app.post("/webhook", async (req, res) => {
  var id = res.req.body.session.substr(43);
  console.log(id);
  const agent = new WebhookClient({ request: req, response: res });

  function hi(agent) {
    console.log(`intent  =>  hi`);
    agent.add("Hello there, I am Sameer Ahmed from server side!");
  }

  function fallback(agent) {
    agent.add("Fallback Intent called!");
  }

  async function booking(agent) {
    const { email, phone, arrival, destination, date, number } =
      agent.parameters;

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // true for 465, false for other ports
      auth: {
        user: "sameerkhansk2310@gmail.com",
        pass: "prjd nsnf efta boks",
      },
    });

    agent.add(
      `Hi there, Your booking from ${arrival} to ${destination} at ${date} date has been booked for ${number} people! we sent an email at ${email} and also in your phone number ${phone} from server.!`
    );
    console.log(arrival);
    console.log(destination);
    console.log(date);
    console.log(phone);
    console.log(email);

    // Save booking to Supabase
    try {
      const { data, error } = await supabase
        .from("bookings")
        .insert([
          {
            email: email,
            phone: phone,
            arrival: arrival,
            destination: destination,
            date: date,
            number_of_people: number,
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (error) {
        console.error("Error saving to Supabase:", error);
      } else {
        console.log("Booking saved to Supabase:", data);
      }
    } catch (err) {
      console.error("Supabase error:", err);
    }

    // Send email
    (async () => {
      const info = await transporter.sendMail({
        from: '"SAMEER AHMED" <sameerkhansk2310@gmail.com>',
        to: email,
        subject: "Your Order Has Been Booked ✔",
        text: `Hi there, Your booking from ${arrival} to ${destination} at ${date} date has been booked for ${number} people! we sent an email at ${email} and also in your phone number ${phone} from server.!`, // plain‑text body
      });

      console.log("Message sent:", info.messageId);
    })();
  }
  let intentMap = new Map();
  intentMap.set("Default Welcome Intent", hi);
  intentMap.set("Default Fallback Intent", fallback);
  intentMap.set("ticket", booking);
  agent.handleRequest(intentMap);
});

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});