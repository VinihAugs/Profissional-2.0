import { LabPreview } from "../components/LabPreview";
import { useLanguage } from "../contexts/LanguageContext";
import "./lab.css";
export default function Lab() {
  const { t } = useLanguage();
  return (
    <section className="page">
      <div className="eyebrow">{t("Experiments", "Experimentos", "実験")}</div>
      <h1>Creative Lab</h1>
      <p className="lead">
        {t(
          "A space to explore how light, voice and storytelling change the way we interact with a screen.",
          "Um espaço para explorar como luz, voz e narrativa mudam nossa interação com a tela.",
          "光や声、物語によって画面との関わり方がどう変わるかを探る場所です。",
        )}
      </p>
      <h2 className="sr">{t("Experiences", "Experiências", "体験一覧")}</h2>
      <LabPreview
        details={[
          t(
            "Keyboard access includes a full reveal. The microphone stays off until you choose voice.",
            "O teclado permite revelar tudo. O microfone só liga se você escolher voz.",
            "キーボードで全体を表示できます。音声操作を選ぶまでマイクはオフです。",
          ),
          t(
            "In this illustrated, cinematic concept, a character inspired by Vinicius collects a pen, a notebook, a laptop and finally an employment contract.",
            "Neste conceito ilustrado de linguagem cinematográfica, um personagem inspirado em Vinicius coleta uma caneta, um caderno, um notebook e, por fim, um contrato de trabalho.",
            "映画のようなイラストで描く構想です。Viniciusをモデルにした主人公が、ペン、ノート、ノートパソコン、最後に雇用契約書を手に入れます。",
          ),
        ]}
      />
    </section>
  );
}
