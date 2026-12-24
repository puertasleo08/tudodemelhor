# Tudo de Melhor · Auditoria do comparador

23 de dezembro de 2026 · Revisão local, sem publicação

## Cálculo e comportamento

O comparador já recalculava os prazos ao alterar os modelos. A troca cancelava o evento de análise pendente e não agendava outro. Agora as alterações de seleção e formulário atualizam o evento com o grupo atual e a economia em reais, com centavos. A carga inicial não registra interação.

A implementação anterior arredondava a diferença dos custos antes de dividir valores em ponto flutuante. Isso podia divergir dos custos individuais apresentados e produzir um mês extra em divisões no limite exato. Os custos agora são arredondados individualmente a centavos. O prazo usa o preço em centavos dividido pela economia em centavos, com arredondamento para cima.

O consumo em Wh/km é comum aos modelos. As diferenças de prazo vêm dos preços. A tarifa zero representa recarga gratuita e gera aviso. Distância zero, entrada ausente ou inválida e economia nula ou negativa não geram ranking. O preço do litro e o rendimento em km/L são editáveis para carro e moto.

O custo-benefício é a nota editorial por R$ 1.000, com duas casas decimais. Os empates permanecem visíveis. A autonomia é declarada e pode estar ausente. As barras mostram proporções relativas ao maior valor de cada critério.

## Testes locais

Com 20 km/dia, 22 dias, 25 Wh/km e R$ 0,95/kWh, o custo de recarga é de R$ 10,45 por mês.

| Transporte | Premissa | Economia mensal |
|---|---|---:|
| Aplicativo | R$ 2,30/km | R$ 1.001,55 |
| Carro | R$ 6,30/L e 11 km/L | R$ 241,55 |
| Moto | R$ 6,30/L e 35 km/L | R$ 68,75 |
| Ônibus | Duas passagens de R$ 5,00 por dia | R$ 209,55 |

- Chrome com dois e três modelos, cinco critérios, empate de prazo, redução de movimento e menu em larguras de 320 a 1.280 px.
- HTML5 analisado em 80 arquivos, com 102 erros de parsing corrigidos. Os 79 blocos JSON-LD existentes passaram na leitura JSON. A página de tablet em noindex não contém bloco JSON-LD.
- O validador de guias aprovou 35 páginas sem erros críticos. Continuam três capas compartilhadas entre guias.
- As tags de script preexistentes fora do JSON-LD e os destinos meli.la permaneceram iguais. As LPs ficaram de fora.
- O robots.txt permite rastreamento e aponta para o sitemap. O XML contém /comparador uma vez. A indexação efetiva no Google não foi medida.

## Alterações do site por arquivo

O menu padrão ganhou o link Comparador no desktop e no celular, o botão com aria-controls e espaçamento responsivo. O menu compacto passa a ser usado abaixo de 1.024 px. O rodapé ganhou o link na navegação. Os ajustes de escape em parâmetros preservam os endereços interpretados pelo navegador.

| Arquivo | Alterações |
|---|---|
| `js/comparador.js` | Menu móvel, critérios, vencedores, empates, barras, cálculo, avisos, validação e evento calculadora_economia. |
| `src/input.css` | Estilos dos painéis, barras, colunas, selos, foco visual, transições, redução de movimento e seletor da barra de rolagem de categorias. |
| `assets/css/styles.css` | CSS local recompilado com Tailwind. |
| `sitemap.xml` | Data de modificação da Home atualizada para 23/12/2026. A entrada do comparador já tinha essa data. |
| `acabou-bateria-bicicleta-eletrica-o-que-fazer.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `autonomia-real-bicicleta-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `autopropelido-o-que-e-regras.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `bateria-litio-ou-chumbo-acido-scooter-bike.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `bicicleta-eletrica-1000w-precisa-cnh.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `bicicleta-eletrica-dobravel-ou-aro-26.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `bicicleta-eletrica-emagrece-ou-substitui-academia.html` | Menu padrão e rodapé. |
| `bicicleta-eletrica-ou-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `bicicleta-eletrica-sobe-ladeira.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `categorias.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `como-calibrar-pneu-patinete-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `como-cuidar-bateria-litio-bicicleta-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `como-evitar-roubo-bicicleta-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `como-lojas-de-bicicletas-e-scooters-eletricas-atraem-clientes-no-google.html` | Menu padrão e rodapé. |
| `comparador.html` | Menu padrão e rodapé, título, descrição, robots, Open Graph, Twitter, WebPage, critérios, instruções e rendimento em km/L. |
| `contato.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `diferenca-autopropelido-e-ciclomotor.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `diferenca-scooter-x13-foston-chopper-60v-max.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `equipamentos-obrigatorios-bicicleta-eletrica-patinete.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `foston-x13-max.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `freio-disco-mecanico-ou-hidraulico-bike-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `guia-bicicleta-eletrica-1000w.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `guias.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `index.html` | Menu padrão e rodapé, card com CTA e três duelos antes de Categorias, data de modificação no JSON-LD, escape no endereço da fonte. |
| `manutencao-scooter-eletrica-quanto-custa.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `melhores-ar-condicionados.html` | Menu padrão e rodapé, escape no endereço da fonte, noindex mantido. |
| `melhores-bicicletas-eletricas-dobraveis.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `melhores-bicicletas-eletricas.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `melhores-motos-eletricas.html` | Menu padrão e rodapé, remoção de fechamento div excedente nos relacionados, escape no endereço da fonte. |
| `melhores-patinetes-eletricos.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `melhores-scooters-eletricas.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `o-que-avaliar-no-imovel-para-ter-bicicleta-ou-scooter-eletrica.html` | Menu padrão e rodapé. |
| `o-que-e-pedal-assistido-como-funciona.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `patinete-eletrico-bicicleta-eletrica-pode-andar-na-chuva.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `patinete-eletrico-com-banco-ou-sem-banco.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `patinete-eletrico-para-100kg-120kg.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `pode-entrar-metro-bicicleta-eletrica-dobravel.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `pode-lavar-bicicleta-eletrica-andar-na-chuva.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `privacidade.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `qual-potencia-ideal-350w-500w-750w-1000w.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `qual-potencia-motor-eletrico-subir-morro.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `quanto-custa-trocar-bateria-bicicleta-scooter-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `quanto-gasta-carregar-scooter-bicicleta-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `quanto-gasta-energia-carregar-scooter-bike-eletrica.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-bike-dobravel-350w.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-bike-dobravel-400w.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-foston-s09-pro-bluetooth.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-galaxy-tab-s11.html` | Menu padrão e rodapé, escape no endereço da fonte, noindex mantido. |
| `review-hitway-h18.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-honeywhale-b20.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-honeywhale-g3-pro.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-honeywhale-m2-max-b.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-honeywhale-s6-s.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-inow-v40-pro.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-moto-eletrica-chopper.html` | Menu padrão e rodapé, escape no endereço da fonte, escape nos endereços das imagens. |
| `review-moto-eletrica-gt600.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-nado-k3.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-oimotoo-a9.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-oimotoo-patinete-350w.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-oimotoo-s6.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-ouxi-gt2000.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-ouxi-v8-pro.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-scooter-1000w-48v.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-scooter-azm-x13.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-scooter-eletrico-dx5.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-scooter-x13-60v.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-scooter-x13-ex-foston.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-v9-max.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-verdevento-1000w-60v.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-xroymexroy-eb5.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `review-xroymexroy-ucitys.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `reviews.html` | Menu padrão e rodapé, substituição da classe com & por classe CSS de rolagem, escape no endereço da fonte. |
| `scooter-eletrica-ou-moto-gasolina.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `scooter-eletrica-pode-andar-na-ciclovia.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `scooter-eletrica-precisa-de-cnh.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `scooter-eletrica-x13.html` | Link no cabeçalho de oferta e no rodapé, com ajustes de espaço no celular e CTA preservado, escape no endereço da fonte. |
| `sobre.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `trocar-uber-por-scooter-eletrica-vale-a-pena.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `trocas.html` | Menu padrão e rodapé, escape no endereço da fonte. |
| `vida-util-bateria-litio-48v-60v.html` | Menu padrão e rodapé, escape no endereço da fonte. |
