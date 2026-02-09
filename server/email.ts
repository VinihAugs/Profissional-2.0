import { Resend } from 'resend';

interface SendEmailParams {
  name: string;
  email: string;
  message: string;
}

export async function sendContactEmail({ name, email, message }: SendEmailParams) {
  console.log('📧 Tentando enviar email de contato via Resend...');
  
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.error('❌ RESEND_API_KEY não configurada');
    throw new Error('RESEND_API_KEY environment variable is required');
  }

  if (!process.env.CONTACT_EMAIL) {
    console.error('❌ CONTACT_EMAIL não configurado');
    throw new Error('CONTACT_EMAIL environment variable is required');
  }

  const recipientEmail = process.env.CONTACT_EMAIL;
  const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'; // Email padrão do Resend para testes
  
  console.log(`📧 Configuração Resend: from=${fromEmail}, to=${recipientEmail}`);

  const resend = new Resend(resendApiKey);

  try {
    console.log('📧 Enviando email via Resend API...');
    const result = await resend.emails.send({
      from: `Portfolio Contact <${fromEmail}>`,
      to: [recipientEmail],
      replyTo: email,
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
    });

    // O SDK do Resend pode retornar { data, error } sem lançar exceção.
    const error = (result as any)?.error;
    if (error) {
      console.error("❌ Resend retornou erro:", error);
      throw new Error(error?.message || "Resend send failed");
    }

    const data = (result as any)?.data ?? result;
    console.log(`✓ Email enviado com sucesso para ${recipientEmail}`);
    const emailId =
      (data as any)?.data?.id ??
      (data as any)?.id ??
      (data as any)?.error?.message ??
      "unknown";
    console.log(`  Email ID: ${emailId}`);
    return data;
  } catch (error: any) {
    console.error('❌ Erro ao enviar email via Resend:');
    console.error('  Mensagem:', error?.message || error);
    if (error?.name) {
      console.error('  Nome:', error.name);
    }
    throw error;
  }
}
