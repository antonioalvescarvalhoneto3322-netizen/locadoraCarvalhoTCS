# Locadora Carvalho — Sistema de Locação de Veículos

**Aluno:** Antônio Alves de Carvalho Neto

Aplicação web em **React + TypeScript** para gerenciar uma locadora de veículos: frota, clientes e todo o ciclo da locação, da retirada à devolução. A interface usa **Bootstrap** (tema escuro nas cores da marca: preto e amarelo) e consome uma API REST simulada com **JSON Server**.

## Funcionalidades

- **Frota por classe**: o cliente escolhe a classe e vê os carros dela.
  - **Essencial**: populares até R$ 50 mil (Gol "Bola", Polo, Onix, Tracker, Siena, Corolla...)
  - **Off-Road**: caminhonetes até R$ 700 mil (Hilux, Ranger, S10, Amarok, L200, RAM, F-150 Raptor...)
  - **Prestige**: luxo até R$ 1,5 milhão (BMW 320i e M4, Porsche 911 e Cayenne, Mercedes, Volvo, Ferrari)
- **Foto, quilometragem e potência do motor** de cada carro.
- **Ranking dos modelos mais alugados**, calculado a partir das locações.
- **Animação 2D**: ao registrar uma locação, um carro amarelo com placa **CARVALHO** atravessa a pista com ronco de motor (sintetizado com a Web Audio API, sem arquivo de áudio).
- Cadastros completos (RF01–RF06), processo de locação (RF07–RF13), consultas (RF14–RF16) e regras de negócio (RN01–RN06).

| Requisito | Onde está |
|---|---|
| RF01–RF06 Cadastros | `pages/marcas`, `categorias`, `modelos`, `veiculos`, `manutencoes`, `clientes` |
| RF07–RF10 Locação, valor previsto, contrato e vistoria de retirada | `pages/locacoes/LocacaoForm.tsx` + `service/locacaoProcessoService.ts` |
| RF11 Devolução (recalcula valor e atualiza km do veículo) | `pages/locacoes/DevolucaoForm.tsx` |
| RF12–RF13 Pagamentos e nota fiscal | `pages/locacoes/LocacaoDetalhe.tsx` |
| RF14–RF15 Listagem com filtros e detalhes | `LocacaoList.tsx`, `LocacaoDetalhe.tsx` |
| RF16 Situação do veículo | `service/frotaService.ts` (`calcularSituacao`) |
| RN01–RN05 | `service/locacaoProcessoService.ts` |
| RN06 Exclusão com dependentes | `service/dependenciaService.ts` |

## Como executar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou superior.

```bash
npm install          # instala as dependências
npm run server       # sobe a API (JSON Server) em http://localhost:3001
npm run dev          # em outro terminal: abre o site em http://localhost:5173
```

> A API precisa estar rodando para o site funcionar. Os dados ficam no arquivo `db.json`.

## Estrutura de pastas

```
locadora-veiculos/
├── db.json                 # banco de dados do JSON Server (dados de exemplo)
├── public/carros/          # fotos dos modelos
└── src/
    ├── components/         # Button, Input, Select, TextArea, Table<T>, Modal, Alert, Navbar, Card...
    ├── hooks/              # useCrudList e useFormulario (lógica comum das telas)
    ├── models/             # uma interface por entidade do MER + valores iniciais e funções auxiliares
    ├── pages/              # uma tela por funcionalidade
    ├── service/            # api.ts (Axios) + um serviço por entidade + regras de negócio
    ├── utils/              # formatação de moeda, km e datas
    ├── App.tsx
    └── main.tsx
```

## Telas

**Início**
![Início](docs/prints/01-inicio.png)

**Frota filtrada por classe**
![Frota por classe](docs/prints/02-frota-classe.png)

**Detalhes do carro com a potência do motor**
![Detalhes do veículo](docs/prints/03-detalhe-veiculo.png)

**Modelos mais alugados**
![Mais alugados](docs/prints/04-mais-alugados.png)

**Nova locação**
![Nova locação](docs/prints/07-nova-locacao.png)

**Animação ao registrar a locação**
![Corrida](docs/prints/08-corrida.png)

**Detalhes da locação (contrato, vistorias, pagamentos e nota fiscal)**
![Detalhe da locação](docs/prints/10-detalhe-locacao.png)

**Devolução**
![Devolução](docs/prints/09-devolucao.png)

**Veículos com situação (disponível, locado, em manutenção)**
![Veículos](docs/prints/05-veiculos.png)

**RN06: marca com modelos não pode ser excluída**
![RN06](docs/prints/06-rn06-marca.png)

**Versão para celular**

<img src="docs/prints/12-mobile-frota.png" alt="Versão mobile" width="300">

## Créditos das imagens

As fotos dos carros são ilustrativas e foram obtidas no [Wikimedia Commons](https://commons.wikimedia.org), sob licenças livres (Creative Commons). A autoria de cada foto está na página do arquivo correspondente no Wikimedia Commons. A logo e o carro 2D são da Locadora Carvalho.
