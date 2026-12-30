import { useEffect, useState, type FormEvent } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Social } from "../components/Work";
import { contact } from "@shared/routes";
type Widget = {
  render: (node: string, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
const key = import.meta.env.VITE_TURNSTILE_SITE_KEY;
function useCaptcha(language: string, attempt: number) {
  const [token, set] = useState("");
  const [failed, fail] = useState(false);
  useEffect(() => {
    set("");
    fail(false);
    if (!key) return;
    let id: string | undefined;
    let alive = true;
    const error = () => {
      if (alive) {
        set("");
        fail(true);
      }
    };
    const script = document.createElement("script");
    const timeout = setTimeout(error, 15000);
    const load = () => {
      clearTimeout(timeout);
      if (!alive) return;
      try {
        id = widget()!.render("#captcha", {
          "response-field": false,
          sitekey: key,
          language,
          action: "contact",
          size: "compact",
          callback: (value: string) => {
            if (alive) {
              set(value);
              fail(false);
            }
          },
          "error-callback": error,
          "expired-callback": error,
          "timeout-callback": error,
        });
      } catch {
        error();
      }
    };
    const widget = () => (window as Window & { turnstile?: Widget }).turnstile;
    if (widget()) load();
    else {
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = load;
      script.onerror = error;
      document.head.append(script);
    }
    return () => {
      alive = false;
      clearTimeout(timeout);
      if (id !== undefined) widget()?.remove(id);
      script.remove();
    };
  }, [language, attempt]);
  return { token, failed };
}
export default function Contact() {
  const { lang, t } = useLanguage();
  const [attempt, retry] = useState(0);
  const { token, failed } = useCaptcha(lang, attempt);
  const messages = {
    idle: "",
    invalid: t(
      "Check your name, email and message length.",
      "Confira nome, e-mail e tamanho da mensagem.",
      "氏名、メールアドレス、本文の長さをご確認ください。",
    ),
    sending: t("Saving…", "Salvando…", "保存中…"),
    saved: t(
      "Message saved. Thank you!",
      "Mensagem salva. Obrigado!",
      "メッセージを保存しました。ありがとうございます。",
    ),
    captcha: t(
      "Verification expired or failed.",
      "A verificação expirou ou falhou.",
      "認証が失敗したか期限切れです。",
    ),
    rate: t(
      "Too many attempts. Wait 15 minutes.",
      "Muitas tentativas. Aguarde 15 minutos.",
      "試行回数が多すぎます。15分お待ちください。",
    ),
    unknown: t(
      "Receipt uncertain. Check via LinkedIn before resending.",
      "Recebimento incerto. Confirme pelo LinkedIn antes de reenviar.",
      "受信を確認できません。再送前にLinkedInでご確認ください。",
    ),
    offline: t(
      "Form unavailable. Please use LinkedIn.",
      "Formulário indisponível. Use o LinkedIn.",
      "フォームを利用できません。LinkedInをご利用ください。",
    ),
  };
  const [state, update] = useState<keyof typeof messages>("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = contact.safeParse({
      ...Object.fromEntries(new FormData(form)),
      turnstileToken: token,
    });
    if (!data.success) {
      update("invalid");
      return;
    }
    update("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data.data),
        signal: AbortSignal.timeout(18000),
      });
      if (r.status === 201 && (await r.json()).saved === true) {
        form.reset();
        update("saved");
      } else
        update(
          r.status === 429
            ? "rate"
            : r.status === 403
              ? "captcha"
              : r.status === 400
                ? "invalid"
                : "unknown",
        );
    } catch {
      update("unknown");
    } finally {
      retry((a) => a + 1);
    }
  }
  return (
    <section className="page contact">
      <div className="eyebrow">Vinicius Augusto</div>
      <h1>{t("Contact", "Contato", "お問い合わせ")}</h1>
      <p className="lead">
        {t(
          "Have a web or mobile role in mind? I’d like to hear about your team, the product and the problems you’re working on.",
          "Tem uma vaga em web ou mobile? Gostaria de conhecer a equipe, o produto e os desafios que estão resolvendo.",
          "ウェブ・モバイル開発の求人について、チームやプロダクト、取り組んでいる課題をぜひお聞かせください。",
        )}
      </p>
      <div className="actions">
        <Social />
      </div>
      {key && (
        <form onSubmit={submit}>
          <p>
            {t(
              "Your details are stored for replies. Cloudflare verifies submissions. Email notifications may use Resend.",
              "Seus dados são salvos para resposta. A Cloudflare verifica o envio. Notificações podem usar o Resend.",
              "返信用に入力内容を保存します。Cloudflareで送信を確認し、通知にResendを使う場合があります。",
            )}
          </p>
          <label>
            {t("Name", "Nome", "氏名")}
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
            />
          </label>
          <label>
            {t("Email", "E-mail", "メールアドレス")}
            <input
              name="email"
              autoComplete="email"
              required
              type="email"
              maxLength={120}
            />
          </label>
          <label>
            {t("Message", "Mensagem", "本文")} (10–2000)
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
            />
          </label>
          <input
            className="trap"
            aria-hidden="true"
            tabIndex={-1}
            name="website"
            autoComplete="off"
          />
          <div id="captcha" />
          {failed && (
            <button type="button" onClick={() => retry((a) => a + 1)}>
              {t("Retry verification", "Repetir verificação", "再認証")}
            </button>
          )}
          <button disabled={!token || state === "sending"}>
            {t("Send", "Enviar", "送信")}
          </button>
        </form>
      )}
      <p role="status">{!key ? messages.offline : messages[state]}</p>
      {failed && <p role="alert">{messages.captcha}</p>}
    </section>
  );
}
