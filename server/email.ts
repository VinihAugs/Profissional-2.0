import nodemailer from 'nodemailer';

interface SendEmailParams {
  name: string;
  email: string;
  message: string;
}

export async function sendContactEmail({ name, email, message }: SendEmailParams) {
  console.log('📧 Tentando enviar email de contato...');
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!process.env.CONTACT_EMAIL) {
    throw new Error('CONTACT_EMAIL environment variable is required');
  }
  const recipientEmail = process.env.CONTACT_EMAIL;
  
  console.log(`📧 Configuração SMTP: host=${smtpHost}, port=${smtpPort}, user=${smtpUser}, recipient=${recipientEmail}`);

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.log('❌ Email não configurado. Mensagem recebida:');
    console.log(`Nome: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Mensagem: ${message}`);
    return;
  }

  console.log('📧 Criando transporter SMTP...');
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    connectionTimeout: 20000, // 20 segundos
    greetingTimeout: 10000,   // 10 segundos
    socketTimeout: 20000,     // 20 segundos
    tls: {
      rejectUnauthorized: false,
    },
  });
  console.log('📧 Transporter criado, verificando conexão...');

  const mailOptions = {
    from: `"Portfolio Contact" <${smtpUser}>`,
    to: recipientEmail,
    subject: `Nova mensagem de contato de ${name}`,
    html: `
      <h2>Nova mensagem de contato do portfólio</h2>
      <p><strong>Nome:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Mensagem:</strong></p>
      <p>${message.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><small>Enviado através do formulário de contato do portfólio</small></p>
    `,
    text: `
Nova mensagem de contato do portfólio

Nome: ${name}
Email: ${email}

Mensagem:
${message}
    `.trim(),
    replyTo: email,
  };

  try {
    console.log('📧 Tentando enviar email...');
    const info = await transporter.sendMail(mailOptions);
    console.log(`✓ Email enviado com sucesso para ${recipientEmail}`);
    console.log(`  Message ID: ${info.messageId}`);
    console.log(`  Response: ${info.response}`);
  } catch (error: any) {
    console.error('❌ Erro ao enviar email:');
    console.error('  Tipo:', error?.code || error?.name || 'Unknown');
    console.error('  Mensagem:', error?.message || error);
    if (error?.response) {
      console.error('  Resposta do servidor:', error.response);
    }
    if (error?.command) {
      console.error('  Comando SMTP:', error.command);
    }
    if (error?.responseCode) {
      console.error('  Código de resposta:', error.responseCode);
    }
    console.error('  Stack:', error?.stack);
    throw error;
  }
}

