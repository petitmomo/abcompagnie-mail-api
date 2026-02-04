import nodemailer from "nodemailer";

export default async function handler(req, res) {
  // ✅ Définir les domaines autorisés
  const allowedOrigins = [
    "https://www.abcompagnie.net",
    "https://abcompagnie.net"
  ];

  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  // ✅ En-têtes CORS
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // ✅ Réponse rapide pour les requêtes préflight
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // ✅ Bloquer les autres méthodes que POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // ✅ Lire les données JSON envoyées
  const data = req.body;

  if (!data || !data.email || !data.service) {
    return res
      .status(400)
      .json({ success: false, message: "Données manquantes" });
  }

  try {
    // ✅ Configuration du transport SMTP (Gmail)
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // ✅ Envoi du mail
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.DESTINATION_EMAIL,
      subject: `Demande de service : ${data.service}`,
      html: `
        <h2>Nouvelle demande de service</h2>
        <p><strong>Nom :</strong> ${data.nom || "Non précisé"}</p>
        <p><strong>Téléphone :</strong> ${data.telephone || "Non précisé"}</p>
        <p><strong>Email :</strong> ${data.email}</p>
        <p><strong>Service :</strong> ${data.service}</p>
        <p><strong>Description :</strong><br>${(data.description || "")
          .replace(/\n/g, "<br>")
          .trim()}</p>
      `,
    });

    // ✅ Réponse JSON claire
    return res
      .status(200)
      .json({ success: true, message: "Demande envoyée ✅" });
  } catch (error) {
    console.error("Erreur d’envoi :", error);
    return res.status(500).json({
      success: false,
      message: "Erreur d’envoi d’email",
      error: error.message,
    });
  }
}
