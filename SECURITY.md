# Política de segurança

Obrigado por ajudar a manter **Profissional 2.0** seguro.

## Versões suportadas

| Versão / ramo | Suporte a correções de segurança |
|---------------|----------------------------------|
| `main`        | Sim (ramo ativo)                 |
| Outros ramos  | Apenas se explicitamente indicados |

Versões antigas ou forks não listados podem não receber correções. Priorizamos o ramo padrão de desenvolvimento.

## Como reportar uma vulnerabilidade

**Não abra issue pública** para descrever falhas de segurança (isso expõe outros usuários antes de existir correção).

### Repositório **público** no GitHub

O GitHub só oferece **Private vulnerability reporting** em repositórios **públicos**. Se o repositório for **privado**, essa opção **não aparece** em **Settings → Advanced Security** — não é um bug da interface.

Quando o repo for público e o recurso estiver ativo:

1. Aba **Security** do repositório → área de **advisories** / avisos de segurança.
2. Botão **Report a vulnerability** (formulário privado no GitHub).

Ativação (só faz sentido com repo **público**): **Settings** → **Security** → **Advanced Security** → **Private vulnerability reporting** → **Enable**.

### Repositório **privado** ou sem o botão acima

Use um canal que não exponha detalhes em issues públicas, por exemplo:

- Formulário de contato ou canal indicado no **site do projeto** (se existir).
- Mensagem ao mantenedor por um meio que você combine (sem colocar e-mail pessoal no código, se preferir usar apenas o perfil/contato do site).

(O mantenedor pode, após receber o relatório, criar um **security advisory** no GitHub para rastrear a correção, se desejar.)

### Como você (mantenedor) recebe no e-mail **sem** publicar o endereço no código

O GitHub usa a **conta**, não o `SECURITY.md`, para notificar:

- Ajuste o e-mail nas notificações: [GitHub → Settings → Notifications](https://github.com/settings/notifications) (inclua **Security alerts** / alertas de segurança conforme preferir).
- Relatórios de vulnerabilidade privados chegam como notificação do GitHub; o endereço fica só nas **configurações da sua conta**, não no repositório.
- **Dependabot** e outros alertas de segurança do GitHub também seguem essas preferências de notificação.

Assim você **não precisa** colocar e-mail no `SECURITY.md`, no `README` nem no código para receber avisos de segurança pelo GitHub.

### O que incluir no relatório

- Descrição clara do problema e impacto (confidencialidade, integridade, disponibilidade, etc.).
- Passos para reproduzir ou prova de conceito **mínima** (sem dados reais de terceiros).
- Versão afetada (commit, tag ou estimativa de data), se souber.
- Se já houve divulgação pública ou exploração ativa (se aplicável).

Evite anexar dados pessoais desnecessários; prefira exemplos fictícios.

## O que esperar após o envio

- **Confirmação de recebimento** quando possível (em até alguns dias úteis).
- Avaliação do relato e, se for válido, planejamento de correção e divulgação coordenada.
- Crédito na advisories ou changelog, se desejar e se for apropriado (como vocês combinarem).

Prazos exatos dependem da gravidade e da disponibilidade dos mantenedores; incidentes críticos são priorizados.

## Divulgação responsável

Pedimos que **não divulgue publicamente** detalhes da falha até haver correção disponível ou prazo combinado, para reduzir risco a quem usa o projeto.

## Escopo

Esta política aplica-se a vulnerabilidades **neste repositório** (código, dependências diretas do app, configuração documentada). Relatos sobre infraestrutura de terceiros (por exemplo hospedagem ou serviços externos) devem ser direcionados aos respectivos provedores, salvo quando o problema for claramente causado pelo uso deste código.

---

*Relatório privado nativo do GitHub (**Private vulnerability reporting**) existe só em repositórios **públicos**. Em repos privados, use os canais descritos acima. Notificações de alertas (ex.: Dependabot): [Notifications](https://github.com/settings/notifications). Documentação: [Configuring private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/configuring-private-vulnerability-reporting-for-a-repository).*
