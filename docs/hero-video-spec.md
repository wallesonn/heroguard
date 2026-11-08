# Especificação Oficial: Vídeo Hero ChatGuard (30 Segundos)

**Versão:** 1.0  
**Status:** Aprovado  
**Tipo:** Especificação Audiovisual e Direção de Produção  
**Projeto:** ChatGuard (`chatguard-app`)  
**Data:** 25 de Outubro de 2026  

> **Nota de 2026-11-08 — ativo entregue e integrado.** O vídeo está na landing
> como `public/videos/hero-1080p.mp4` (e `hero-720p.mp4` no mobile). O
> comportamento em produção está em `docs/landing-page.md` §8.2 e o registro da
> integração em `docs/implementation-progress.md`. Este documento continua
> sendo a **especificação de produção** do ativo; "ChatGuard" e
> `chatguard.com.br` são referências históricas (o projeto é HeroGuard desde
> 2026-10-23). Duração entregue: 30,89 s.

---

## 1. Visão Geral e Objetivo
Vídeo institucional cinematográfico de **30 segundos** projetado para a Hero Section (topo da Landing Page) e reaproveitamento em campanhas de tráfego pago (Meta Ads, Instagram Reels, TikTok, YouTube).

O objetivo é gerar identificação e conexão emocional imediata com pais de pré-adolescentes, ilustrando a transição do ruído e isolamento digital para a presença, acolhimento e escuta familiar, viabilizados pela triagem inteligente do ChatGuard.

* **Mensagem Principal:** *"Você não precisa olhar tudo. Precisa saber o que merece sua atenção."*
* **Mensagem Institucional:** *"ChatGuard — Menos ruído. Mais contexto."* | *"Proteção também é presença."*
* **Tom da Marca:** Acolhedor, consciente, sóbrio e protetor. **Zero pânico moral, paranoia ou vigilância invasiva.**

---

## 2. Decisões Aprovadas de Produção

1. **Duração:** 30:00 segundos exatos.
2. **Formato:** 16:9 Widescreen Nativo (4K / 1080p) com *Safe Area* centralizada em 9:16 para corte vertical.
3. **Áudio:** **100% sem diálogos e sem locução**. Sustentado por atuação visual, sound design imersivo (SFX), trilha neoclássica intimista e tipografia na tela.
4. **Casting:** Família brasileira representativa com pele morena/parda:
   * **Pai:** ~40 anos, traços acolhedores, olhar maduro e sereno.
   * **Filha:** ~11 a 12 anos (início da pré-adolescência), traços infantis/jovens, expressiva, olhar sensível e vulnerável.
5. **Storytelling Cromático (*Color Grading*):**
   * **Cena da Filha Sozinha (Ruído Digital):** Penumbra profunda, ambiente frio e sombrio, luz azul/ciano da tela do celular, sombras duras (sensação de isolamento e sobrecarga).
   * **Cena com o Pai / Juntos (Presença Real):** Ambiente claro, iluminado e banhado por tons quentes de âmbar, dourado e madeira (sensação de clareza, segurança e alívio imediato).
6. **Comportamento do Aparelho:** O smartphone fica naturalmente sobre a mesa de cabeceira/móvel (não precisa estar escondido). O pai intervém com diálogo afetuoso, sem arrancar o aparelho nem agir de forma punitiva.
7. **Movimento Contínuo de Câmera e Transições Fluidas (Motivated Camera Motion):**
   * Eliminar cortes secos estáticos entre ambientes. A câmera deve usar movimentos motivados de transição (dolly, tracking, travelling contínuo) conectando as cenas para evitar a sensação de "clipes colados".
   * **Transição Bloco 1 -> 2:** O pai encosta a porta; a câmera continua em movimento suave adentrando o quarto e se aproximando da cama até ancorar no enquadramento exato onde a menina pega o celular (início do Bloco 2).
   * **Transição Bloco 2 -> 3:** A luz azul pulsa; a câmera faz um recuo suave em direção à fresta da porta enquanto a vibração do celular no corredor já começa a soar (J-Cut).
   * **Transição Bloco 3 -> 4:** O pai vira o corpo no corredor em direção à porta; a câmera o acompanha em tracking shot até a maçaneta girar e a faixa de luz dourada inundar o chão do quarto.
   * **Transição Bloco 4 -> 5:** Do toque no ombro, a câmera faz um recuo suave (slow pull-back) abrindo para o plano conjunto acolhedor dos dois conversando.
8. **Ficha de Figurino e Consistência de Elenco (Wardrobe & Character Lock):**
   * **Filha (11–12 anos):** Pijama clássico de algodão liso sem estampas (cinza claro mescla ou off-white), cabelos escuros ondulados soltos até os ombros. Identidade facial ancorada no Take 2 aprovado.
   * **Pai (~40 anos):** Camiseta manga longa lisa ou henley em tom neutro (azul-marinho escuro ou cinza grafite), calça escura casual, relógio de pulso discreto com pulseira escura, barba curta e alinhada. Identidade facial ancorada no Keyframe 2 e 3.
9. **Controle de Enquadramento: Start Frame, End Frame e Referência de Personagem:**
   * As artes e frames aprovados funcionam de três formas na pipeline:
     1. *Start Frame (`image_url`):* Ponto inicial de partida da tomada.
     2. *End Frame (`end_image_url`):* Ponto final de chegada da tomada (ex.: Take 1 termina no enquadramento inicial do Take 2 via interpolação de movimento de câmera).
     3. *Character Reference (`reference_image_urls`):* Guia de elenco e figurino quando a cena começa em um objeto/ambiente antes do personagem entrar em quadro.

---

## 3. Roteiro Decupado Cena a Cena (30s)

### [00:00 – 05:00] Bloco 1: O "Boa Noite" (5s)
* **Visual:** Quarto aconchegante à meia-luz. O pai beija a testa da filha deitada na cama; ela fecha os olhos confortável. O pai apaga o interruptor do abajur e encosta a porta devagar.
* **Áudio/SFX:** Piano acústico com feltro suave; som macio do abajur e da porta de madeira encostando.

### [05:00 – 10:00] Bloco 2: O Pulso Digital / Isolamento (5s)
* **Visual:** O smartphone na mesa de cabeceira vibra repetidamente no escuro. A menina (11-12 anos) pega o aparelho naturalmente. Seu rosto é iluminado pelo brilho frio, azul e penetrante da tela. Notificações rolando em ritmo acelerado; semblante tenso e ansioso.
* **Áudio/SFX:** Vibração repetitiva na madeira (`bzzz... bzzz`), som de zumbido estático simulando sobrecarga sensorial. A melodia de piano cessa e entra uma pulsação eletrônica tensa de sub-graves.

### [10:00 – 17:00] Bloco 3: O Filtro Inteligente / Corredor (7s)
* **Visual:** Corredor iluminado por arandelas douradas e quentes. O pai sente o celular vibrar no bolso. Close na tela minimalista em dark mode do ChatGuard: card em tom **Amarelo Âmbar (🟡)** sinalizando *"Padrão atípico de mensagens detectado"*. O pai guarda o aparelho com expressão calma e consciente, virando-se para o quarto.
* **Áudio/SFX:** Pulso tátil duplo no bolso; nota de violoncelo que transmite foco e serenidade.

### [17:00 – 24:00] Bloco 4: O Acolhimento / Quebra da Tensão (7s)
* **Visual:** A porta se abre suavemente, projetando uma faixa de luz dourada. O pai entra e acende o abajur de luz quente, neutralizando instantaneamente o azul frio da tela. Ele senta na beirada da cama com ternura e pousa a mão no ombro da filha. A menina pousa o celular virado para baixo no cobertor; sua expressão relaxa em um meio sorriso de alívio genuíno.
* **Áudio/SFX:** Clique do abajur (o zumbido estático da tela se cala de imediato); o piano retorna em harmonia aberta, luminosa e acolhedora. Suspiro suave de alívio.

### [24:00 – 30:00] Bloco 5: Assinatura e Mensagem (6s)
* **Visual:** Plano médio de pai e filha conversando em cumplicidade na sala/quarto iluminado. A cena ganha um desfoque cinematográfico suave para a entrada dos letterings:
  * *Aos 24:50 - 27:00:*  
    > **"Você não precisa olhar tudo.**  
    > **Precisa saber o que merece sua atenção."**
  * *Aos 27:00 - 30:00:*  
    > **"Proteção também é presença."**  
    > **[ Logo ChatGuard ]**  
    > `chatguard.com.br`
* **Áudio:** Resolução harmônica da trilha sonora com eco calmo e caloroso.

---

## 4. Referências Visuais Aprovadas (Styleframes)
As artes conceituais aprovadas pelo usuário como guia estético para a produção encontram-se nos caminhos:
- **Keyframe 1 (Filha no Escuro):** `C:\Users\Hermes\AppData\Local\hermes\profiles\arte-visual\cache\generated\images\openrouter_openai_gpt-image-2_5-sunburst_20261025_185909_3459bc52.png`
- **Keyframe 2 (Pai no Corredor):** `C:\Users\Hermes\AppData\Local\hermes\profiles\arte-visual\cache\generated\images\openrouter_openai_gpt-image-2_5-sunburst_20261025_185943_edef1698.png`
- **Keyframe 3 (Pai e Filha Juntos):** `C:\Users\Hermes\AppData\Local\hermes\profiles\arte-visual\cache\generated\images\openrouter_openai_gpt-image-2_5-sunburst_20261025_190028_e0939ac2.png`

---

## 5. Próxima Etapa
Encaminhamento das decisões de produção ao **Capivarte (`arte-visual`)** para animação/geração do vídeo via pipeline integrado (Higgsfield Video Gen), utilizando as imagens conceituais aprovadas como base de continuidade de personagens e iluminação.
