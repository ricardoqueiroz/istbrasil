import nodemailer from 'nodemailer';

const obterOpcoesSmtpGeral = (env = process.env) => ({
    host: env.SMTP_HOST || 'localhost',
    port: Number(env.SMTP_PORT) || 587,
    secure: env.SMTP_SECURE === 'true',
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    tls: { rejectUnauthorized: env.SMTP_REJECT_UNAUTHORIZED === 'true' }
});

export const mailTransporter = nodemailer.createTransport(obterOpcoesSmtpGeral());

export async function enviarEmail({ to, subject, html, text, fromName, fromAddress, replyTo }, transporte = mailTransporter) {
    if (!to || !subject || (!html && !text)) {
        throw new TypeError('Destinatário, assunto e conteúdo do e-mail são obrigatórios.');
    }

    const nomeRemetente = fromName || process.env.MAIL_FROM_NAME || 'IST Brasil';
    const enderecoRemetente = fromAddress || process.env.MAIL_FROM_ADDRESS;
    if (typeof enderecoRemetente !== 'string' || !enderecoRemetente.trim()) {
        throw new Error('MAIL_FROM_ADDRESS não configurado.');
    }
    const mensagem = {
        from: { name: nomeRemetente, address: enderecoRemetente },
        to,
        subject,
        ...(html ? { html } : {}),
        ...(text ? { text } : {}),
        ...(replyTo ? { replyTo } : {})
    };

    return transporte.sendMail(mensagem);
}

export async function sendMail({ fromName, subject, html, replyTo }) {
    return enviarEmail({
        fromName,
        fromAddress: process.env.MAIL_FROM_ADDRESS,
        to: 'presidencia@istbrasil.org.br',
        subject,
        html,
        replyTo
    });
}

// Envio genérico para o próprio usuário (ex: confirmação de cadastro), diferente do sendMail acima
// que sempre encaminha para a presidência (fluxo do Fale Conosco).
export async function sendAccountMail({ to, subject, html }) {
    const fromName = process.env.MAIL_FROM_NAME || 'IST Brasil';
    return enviarEmail({
        fromName,
        to,
        subject,
        html
    });
}

