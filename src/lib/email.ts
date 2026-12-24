import nodemailer from "nodemailer";

export interface EmailGonderimSonuc {
  ok: boolean;
  devFallback?: boolean;
  hata?: string;
}

function getFromAddress(): string {
  return (
    process.env.EMAIL_FROM ||
    (process.env.GMAIL_USER ? `Takora <${process.env.GMAIL_USER}>` : "") ||
    (process.env.SMTP_USER ? `Takora <${process.env.SMTP_USER}>` : "") ||
    "Takora <onboarding@resend.dev>"
  );
}

export async function epostaGonder({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailGonderimSonuc> {
  // 1. Brevo HTTP API (Ücretsiz 300 mail/gün, özel domain gerektirmez)
  if (process.env.BREVO_API_KEY) {
    const senderEmail =
      process.env.EMAIL_FROM ||
      process.env.GMAIL_USER ||
      process.env.SMTP_USER ||
      "";
    if (!senderEmail) {
      return {
        ok: false,
        hata: "BREVO_API_KEY ile birlikte gönderici adresi için EMAIL_FROM tanımlanmalıdır.",
      };
    }
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Takora", email: senderEmail.replace(/^.*<|>$/g, "").trim() },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error("[Email/Brevo] Gönderim hatası:", errText);
        return { ok: false, hata: "E-posta gönderilemedi." };
      }
      return { ok: true };
    } catch (err) {
      console.error("[Email/Brevo] Bağlantı hatası:", err);
      return { ok: false, hata: "E-posta servisine ulaşılamadı." };
    }
  }

  // 2. Resend API (domain doğrulandığında tek env ile çalışır)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getFromAddress(),
          to: [to],
          subject,
          html,
          text,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error("[Email/Resend] Gönderim hatası:", errText);
        return { ok: false, hata: "E-posta gönderilemedi." };
      }
      return { ok: true };
    } catch (err) {
      console.error("[Email/Resend] Bağlantı hatası:", err);
      return { ok: false, hata: "E-posta servisine ulaşılamadı." };
    }
  }

  // 2. Gmail SMTP veya Özel SMTP (Nodemailer)
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : "");

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: getFromAddress(),
        to,
        subject,
        text,
        html,
      });
      return { ok: true };
    } catch (err) {
      console.error("[Email/SMTP] Gönderim hatası:", err);
      return { ok: false, hata: "E-posta gönderilirken hata oluştu." };
    }
  }

  // 3. Geliştirme ortamı fallback (SMTP henüz tanımlanmamışsa konsola yazar)
  if (process.env.NODE_ENV !== "production") {
    console.info(`\n========== [TAKORA DEV E-POSTA] ==========\nAlıcı: ${to}\nKonu: ${subject}\n${text}\n==========================================\n`);
    return { ok: true, devFallback: true };
  }

  return {
    ok: false,
    hata: "E-posta gönderim servisi yapılandırılmamış (GMAIL_USER / GMAIL_APP_PASSWORD veya RESEND_API_KEY eksik).",
  };
}

function kodSablonHtml(baslik: string, aciklama: string, kod: string): string {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:460px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px;background:#ffffff;color:#18181b;">
    <div style="font-size:18px;font-weight:700;margin-bottom:8px;">Takora</div>
    <h1 style="font-size:16px;font-weight:600;margin:0 0 8px;">${baslik}</h1>
    <p style="font-size:14px;color:#52525b;line-height:1.5;margin:0 0 20px;">${aciklama}</p>
    <div style="background:#f4f4f5;border-radius:10px;padding:16px;text-align:center;letter-spacing:8px;font-size:28px;font-weight:700;color:#18181b;">
      ${kod}
    </div>
    <p style="font-size:12px;color:#71717a;margin:20px 0 0;">Bu kod 15 dakika boyunca geçerlidir. İşlemi siz başlatmadıysanız bu e-postayı dikkate almayın.</p>
  </div>`;
}

export async function dogrulamaKoduEpostasiGonder(
  email: string,
  kod: string
): Promise<EmailGonderimSonuc> {
  return epostaGonder({
    to: email,
    subject: `${kod} — Takora E-posta Doğrulama Kodunuz`,
    text: `Takora hesabınızı doğrulamak için 6 haneli kodunuz: ${kod} (15 dakika geçerlidir).`,
    html: kodSablonHtml(
      "E-posta Adresinizi Doğrulayın",
      "Takora hesabınızı etkinleştirmek için aşağıdaki 6 haneli doğrulama kodunu ekrana girin:",
      kod
    ),
  });
}

export async function sifreSifirlamaEpostasiGonder(
  email: string,
  kod: string
): Promise<EmailGonderimSonuc> {
  return epostaGonder({
    to: email,
    subject: `${kod} — Takora Şifre Sıfırlama Kodunuz`,
    text: `Takora şifrenizi sıfırlamak için 6 haneli kodunuz: ${kod} (15 dakika geçerlidir).`,
    html: kodSablonHtml(
      "Şifre Sıfırlama Talebi",
      "Takora hesap şifrenizi yenilemek için aşağıdaki 6 haneli kodu kullanın:",
      kod
    ),
  });
}
