/**
 * Catita Imóveis – Recebe as autodeclarações do formulário e grava na planilha.
 *
 * COMO USAR (resumo; passo a passo completo no README.md):
 * 1. Crie uma planilha no Google Planilhas.
 * 2. Menu Extensões > Apps Script e cole este arquivo inteiro.
 * 3. Em Configurações do projeto > Propriedades do script, crie PAINEL_TOKEN
 *    com uma senha longa (ela protege o painel interno).
 * 4. Implantar > Nova implantação > Tipo "App da Web"
 *    Executar como: Eu | Quem tem acesso: Qualquer pessoa.
 * 5. Copie a URL gerada (termina em /exec) para o formulário e o painel.
 */

var NOME_ABA = 'Respostas';
var CABECALHO = ['Data/Hora', 'Grupo', 'Nome / Razão Social', 'CPF/CNPJ', 'WhatsApp', 'E-mail', 'Contrato', 'PFAE'];
var GRUPOS = {
  '1': '1 - PF não contribuinte',
  '2': '2 - PF contribuinte',
  '3': '3 - PJ e Holding imobiliário'
};

function obterAba_() {
  var planilha = SpreadsheetApp.getActive();
  var aba = planilha.getSheetByName(NOME_ABA);
  if (!aba) {
    aba = planilha.insertSheet(NOME_ABA);
    aba.appendRow(CABECALHO);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CABECALHO.length).setFontWeight('bold');
    // CPF/CNPJ, WhatsApp e Contrato como texto: preserva zeros à esquerda
    aba.getRange(2, 4, aba.getMaxRows() - 1, 2).setNumberFormat('@');
    aba.getRange(2, 7, aba.getMaxRows() - 1, 1).setNumberFormat('@');
  }
  return aba;
}

// Evita que um valor digitado vire fórmula na planilha (=, +, -, @)
function limpar_(valor, max) {
  var texto = String(valor == null ? '' : valor).trim().substring(0, max || 200);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function resposta_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}

// Recebe o formulário
function doPost(e) {
  try {
    var dados = JSON.parse(e.postData.contents);

    // Campo isca: robôs preenchem, pessoas não. Finge sucesso e descarta.
    if (dados.website) return resposta_({ ok: true });

    var grupo = GRUPOS[String(dados.perfil)];
    var nome = limpar_(dados.nome, 150);
    var documento = limpar_(dados.documento, 30);
    var email = limpar_(dados.email, 150);
    if (!grupo || !nome || !documento || !email) {
      return resposta_({ ok: false, erro: 'Dados obrigatórios ausentes.' });
    }

    var pfae = '-';
    if (String(dados.perfil) === '2') {
      pfae = dados.pfaePendente ? 'Em andamento' : (limpar_(dados.pfae, 30) || '-');
    }

    var dataHora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
    var linha = [dataHora, grupo, nome, documento, limpar_(dados.whatsapp, 30), email, limpar_(dados.contrato, 100), pfae];

    var trava = LockService.getScriptLock();
    trava.waitLock(15000);
    try {
      var aba = obterAba_();
      var proxima = aba.getLastRow() + 1;
      aba.getRange(proxima, 1, 1, linha.length).setNumberFormat('@').setValues([linha]);
    } finally {
      trava.releaseLock();
    }
    return resposta_({ ok: true, dataHora: dataHora });
  } catch (erro) {
    return resposta_({ ok: false, erro: 'Falha ao registrar.' });
  }
}

// Entrega os dados ao painel interno (exige o token)
function doGet(e) {
  var token = PropertiesService.getScriptProperties().getProperty('PAINEL_TOKEN');
  if (!token || !e.parameter || e.parameter.token !== token) {
    return resposta_({ ok: false, erro: 'Acesso negado.' });
  }
  var valores = obterAba_().getDataRange().getValues();
  var registros = valores.slice(1).map(function (l) {
    return {
      dataHora: String(l[0]), grupo: String(l[1]), nome: String(l[2]), documento: String(l[3]),
      whatsapp: String(l[4]), email: String(l[5]), contrato: String(l[6]), pfae: String(l[7])
    };
  });
  return resposta_({ ok: true, registros: registros });
}

// Rode UMA vez no editor para criar a aba "Respostas" e liberar as permissões.
function configurar() {
  obterAba_();
}
