// CONST = variável que não muda, diferente de let.

const ARQUIVO_PERGUNTAS = 'perguntas.json';
// aqui ele faz uma const que le as informações do perguntas.json

const TOTAL_RODADAS = 5;
// quantidade de rodadas

const ATRASO_REVELACAO = 1000;
// atraso para mostrar a resposta (1 segundo)



// QUERY SELECTOR ALL = encontrar e selecionar todos os itens iguais do html

const botoes = document.querySelectorAll('#opcoes button');
// procura os botões dentro do id = "opcoes"
// guarda numa lista: botoes[0] = botão A, botoes[1] = botão B

const numeros = document.querySelectorAll('#opcoes p');
// os <p> dentro das #opcoes que ficam em baixo de cada botão
// também é uma lista: numeros[0] = streams do A, numeros[1] = streams do B



// GET ELEMENT BY ID = procura uma mensagem específica de um HTML

const botaoProxima = document.getElementById('proxima');  
// procura o botão do id="próxima"

const areaQuiz = document.getElementById('opcoes');
// cria uma const para procurar o id="opcoes". a areaQuiz é toda a tela do quiz armazenada no bloco #opcoes

const nota = document.getElementById('nota'); 
// no final, o que antes estava escondido fica aparecendo (elemento.hidden = false); mostra a pontuação

const rotulo = document.getElementById('rotulo');
// no final, o que antes estava escondido fica aparecendo (elemento.hidden = false); mostra o texto "Pontuação"

const voltar = document.getElementById('voltar'); 
// no final, o que antes estava escondido fica aparecendo (elemento.hidden = false); mostra o botão de "Voltar"



// LET = variáveis que mudam durante o jogo

let perguntas = [];
// mostra os textos lidos e vai acumulando
// começa vazia [] e é preenchida com as curiosidades do perguntas.json

let fila = [];
// os textos sorteados da partida (total de 10, 2 por rodada)

let rodadaAtual = 0;
// em qual rodada o jogador está. começa com 0 (primeira rodada) e vai até 4 (quinta rodada)

let acertos = 0;
// pontuação do usuário que vai contabilizando
// começa em 0 e soma 1 a cada acerto

let respondida = false;
// se o cara clicar no botão, o respondida vira true.
// serve para impedir que ele clique duas vezes na mesma rodada



// FUNCTION = bloco de código criado para receber um conjunto de instruções, executando uma tarefa ou calculando um valor. Pode ser nomeada e reutilizada.


/* RESUMO DE CADA FUNÇÃO:

1. formatarStreams(total)
Recebe o número de streams e devolve um texto curto para mostrar na tela. 36100000 vira "36,1 mi" e 583200 vira "583,2 mil".
Existe porque números grandes ficam ilegíveis dentro do cartão. Sem ela, a tela mostraria "36100000".

2. embaralhar(lista)
Recebe uma lista e devolve uma cópia dela em ordem aleatória, como embaralhar cartas. A lista original não é alterada.
Existe para que cada partida tenha artistas e pares diferentes. Sem ela, todo jogo começaria igual.

3. montarFila()
Embaralha todos os artistas e separa os 10 primeiros (5 rodadas x 2 artistas). Esses 10 formam a "fila" da partida.
Existe para sortear só o necessário para o jogo, sem repetir artista. Atenção: não há checagem de empate, então dois artistas do mesmo par podem ter os mesmos streams. Nesse caso, qualquer clique acerta.

4. pegarItensDaRodada()
Devolve os 2 artistas da rodada atual, separando-os da fila. Rodada 0 usa as posições 0 e 1, rodada 1 usa 2 e 3, e assim por diante.
Existe porque mostrarRodada() e escolher() precisam dos mesmos 2 artistas. Sem ela, essa conta teria que ser repetida nas duas. Ela só entrega os dados, não escreve nada na tela.


FUNÇÕES QUE FAZEM O JOGO ANDAR:

5. iniciarPartida()
Começa uma partida do zero: sorteia a fila, volta para a rodada 0, zera os acertos e manda mostrar a primeira rodada.
Existe para deixar o jogo sempre em um estado inicial limpo. Sem ela, os acertos e a fila ficariam com valores de antes.

6. mostrarRodada()
Coloca os 2 artistas nos botões e deixa tudo pronto para o clique: destrava os botões, tira as cores da rodada anterior, esconde os streams e esconde o botão "Próxima".
Existe porque a tela é a mesma em todas as rodadas, e só o conteúdo muda. Sem ela, a rodada 2 apareceria com as cores e os números da rodada 1.

7. escolher(indice)
Roda quando o jogador clica em um artista (indice 0 = A, 1 = B). Trava os botões e confere se o clicado tem mais streams. Depois de 1 segundo, mostra os dois números, pinta o maior de verde e o outro de vermelho, soma o ponto se acertou e mostra o botão "Próxima".
O travamento e a variável respondida evitam clique duplo, que contaria dois pontos na mesma rodada. O atraso de 1 segundo cria suspense antes da revelação.

8. avancar()
Roda quando o jogador clica em "Próxima". Se ainda não for a última rodada, passa para a próxima. Se for a última, chama a tela de pontuação.
Existe porque o botão "Próxima" faz duas coisas diferentes dependendo de onde o jogo está. Sem ela, a rodada 6 tentaria buscar artistas que não existem.

9. mostrarPontuacao()
Esconde o quiz e o botão "Próxima" e mostra a tela final: a nota (ex.: "4/5"), o texto "Pontuação" e o botão "Voltar".
Existe para encerrar a partida. Sem ela, o jogo acabaria sem mostrar o resultado.

10. iniciar()
É a primeira a rodar (última linha do arquivo). Carrega o perguntas.json, confere se há artistas suficientes (mínimo 10), liga os cliques dos botões e chama iniciarPartida().
É async porque precisa esperar o arquivo chegar antes de continuar. Se o arquivo falhar ou tiver poucos artistas, ela para e mostra o erro no Console (F12), em vez de deixar o jogo quebrado na tela.

*/


function formatarStreams(total) {
	const opcoes = { maximumFractionDigits: 1 };
	// opcoes = a regra de formatação: no máximo 1 casa depois da vírgula. se a casa for zero, ela some (5,0 vira "5")

	if (total >= 1000000) {
	// a partir de 1 milhão

		return (total / 1000000).toLocaleString('pt-BR', opcoes) + ' mi';
		// divide por 1 milhão, escreve com vírgula (pt-BR) e coloca " mi" no final. 36100000 vira "36,1 mi"
	}

	return (total / 1000).toLocaleString('pt-BR', opcoes) + ' mil';
	// abaixo de 1 milhão: divide por mil e coloca " mil" no final. 583200 vira "583,2 mil"
}

// a função formatarStreams recebe o número de streams e devolve o texto curto para a tela
// 36100000 vira "36,1 mi" | 583200 vira "583,2 mil" | 5000000 vira "5 mi"


function embaralhar(lista) {
	const copia = [...lista];
	// [...lista] faz uma cópia da lista. assim a lista original não é mexida

	for (let i = copia.length - 1; i > 0; i--) {
	// FOR = repete o bloco várias vezes. aqui começa no último item e vai voltando um por um (i-- = diminui 1 a cada volta)
	// o i é onde a carta sorteada vai ficar. o que está à direita dele já está pronto

		const j = Math.floor(Math.random() * (i + 1));
		// sorteia uma posição aleatória entre as cartas que ainda faltam embaralhar
		// MATH RANDOM = número decimal aleatório entre 0 e 1 | MATH FLOOR = arredonda para baixo

		[copia[i], copia[j]] = [copia[j], copia[i]];
		// troca de lugar o item i com o item j (o sorteado)
  	}

  	return copia;
  	// devolve a lista embaralhada
}

// a função embaralhar recebe uma lista e devolve uma cópia dela em ordem aleatória
// serve para cada partida ter as curiosidades em ordem diferente


function montarFila() {
 	return embaralhar(perguntas).slice(0, TOTAL_RODADAS * 2);
 	// embaralha as curiosidades e pega só as 10 primeiras (5 rodadas x 2)
 	// SLICE = copia uma parte da lista. aqui, do item 0 até antes do 10
 	// nenhuma curiosidade repete porque cada uma aparece uma vez só na lista
}
// a função montarFila sorteia as 10 curiosidades da partida
// a fila fica de 2 em 2: 1ª e 2ª na rodada 1, 3ª e 4ª na rodada 2, e assim por diante


function pegarItensDaRodada() {
 	return [fila[rodadaAtual * 2], fila[rodadaAtual * 2 + 1]];

}
// pega da fila as 2 curiosidades da rodada atual: a do botão A e a do botão B (cada uma com texto e número)
// a fila tem 10 itens, de 2 em 2: rodada 0 usa as posições 0 e 1, rodada 1 usa 2 e 3, rodada 2 usa 4 e 5... (rodadaAtual x 2 e o seguinte)
// só entrega as 2 para quem a chamou (mostrarRodada e escolher). não escreve nada na tela


function iniciarPartida() {
	fila = montarFila();
	// sorteia as 10 curiosidades da partida

	rodadaAtual = 0;
	acertos = 0;
	// zera tudo: volta pra primeira rodada e pontuação 0

	mostrarRodada();
	// chama a função que coloca as curiosidades na tela
}
// a função iniciarPartida começa uma partida do zero
// só arruma tudo e chama as outras funções na ordem certa


function mostrarRodada() {
	const itens = pegarItensDaRodada();
	// pega os 2 artistas dessa rodada

	respondida = false;
	// libera para o jogador poder clicar de novo
	
	botoes.forEach((botao, i) => {
	// FOR EACH = repete o código para cada item da lista. "botao" é o botão da vez e "i" é a posição dele (0 = A, 1 = B)
	// a setinha => é só uma forma curta de escrever uma função

		botao.textContent = itens[i].texto;
		// TEXT CONTENT = escreve o texto dentro do elemento. aqui escreve o nome do artista no botão. no html ele tá assim: <button></button>

		botao.disabled = false;
		// destrava o botão para ele poder ser clicado


		botao.classList.remove('correta', 'errada');
		// tira as cores (classes do CSS) da rodada anterior

		numeros[i].textContent = '';
		// apaga os streams que aparecem embaixo do botão na rodada anterior

		numeros[i].hidden = true;
		// esconde os streams até o jogador responder

		});

	botaoProxima.hidden = true;
	// esconde o botão "Próxima" até o jogador responder
}

// a função mostrarRodada coloca os 2 artistas na tela e deixa tudo pronto para o clique


function escolher(indice) {
	if (respondida) return;
	// se já respondeu, sai da função (RETURN = para tudo aqui). evita o clique duplo

	respondida = true;
	// marca que esta rodada já foi respondida

	botoes.forEach((b) => (b.disabled = true));
	// trava os dois botões

	const itens = pegarItensDaRodada();
  // pega os 2 artistas da rodada

	const totais = itens.map((item) => item.streams);
	// MAP = cria uma nova lista a partir de outra. pega só os streams de cada artista: [streams do A, streams do B]

	const maior = Math.max(...totais);
	// MATH MAX = devolve o maior número da lista. os "..." espalham a lista como valores separados

	const acertou = totais[indice] === maior;
	// acertou = true se os streams do botão clicado forem os maiores, senão false
	// (indice = qual botão foi clicado: 0 = A, 1 = B)
	
	setTimeout(() => {
	// SET TIMEOUT = roda o código de dentro só DEPOIS de um tempo (em milissegundos)

		botoes.forEach((botao, i) => {
			numeros[i].textContent = formatarStreams(totais[i]);
      // escreve o número embaixo do botão, já formatado. virou escreve os streams embaixo do botão, no formato curto. ex.: "36,1 mi"

			numeros[i].hidden = false;
			// mostra o número

			botao.classList.add(totais[i] === maior ? 'correta' : 'errada');
			// o maior ganha a classe 'correta' (verde) e o outro 'errada' (vermelho)
			// o "? :" é um if curto: condição ? se verdadeiro : se falso

			});

		if (acertou) acertos += 1;
		// se acertou, soma 1 ponto (+= 1 significa "soma 1")

		botaoProxima.hidden = false;
		// mostra o botão "Próxima"

		}, ATRASO_REVELACAO);
		// o tempo de espera vem da const lá do topo (1 segundo)
}

// a função escolher roda quando o jogador clica em um artista


function avancar() {
	if (rodadaAtual === TOTAL_RODADAS - 1) {
	// se está na última rodada (índice 4), não tem próxima

		mostrarPontuacao();
		// então mostra a pontuação final

	} else {
	// ELSE = "senão". se não for a última rodada:

		rodadaAtual += 1;
		// vai para a próxima rodada

		mostrarRodada();
		// e coloca as novas curiosidades na tela
	}
}

// a função avancar roda quando o jogador clica em "Próxima"


function mostrarPontuacao() {
	nota.textContent = `${acertos}/${TOTAL_RODADAS}`;
	// escreve a nota no círculo. ex.: "4/5"
	// as crases ` ` permitem colocar variáveis dentro do texto usando ${ }

	areaQuiz.hidden = true;
	// esconde as curiosidades

	botaoProxima.hidden = true;
	// esconde o botão "Próxima"

	nota.hidden = false;
	rotulo.hidden = false;
	voltar.hidden = false;
	// mostra a nota, o texto "Pontuação" e o botão "Voltar"

}

// a função mostrarPontuacao esconde o quiz e mostra a tela final



// ASYNC = marca uma função assíncrona, ou seja: é funcional mesmo carregando demasiada informação, e permite executar tarefas demoradas sem travar a aplicação.

// TRY = tenta rodar o bloco, se der erro ele pula pro catch ao em vez de travar.

// IF = usado para tomar decisões, usando condições de verdadeiro ou falso. Se x for verdadeiro, tal coisa acontece.


async function iniciar() {
try {
	// TRY = tenta rodar o bloco. se alguma linha der erro, pula direto para o catch

		const resposta = await fetch(ARQUIVO_PERGUNTAS);
		// FETCH = pede o arquivo perguntas.json. AWAIT = espera ele chegar antes de continuar
		// resposta = o arquivo que chegou, ainda em formato de texto

		const dados = await resposta.json();
		// JSON() = lê o texto do arquivo e converte para um formato que o JavaScript consegue usar. também precisa esperar (await)
		// dados = o conteúdo do arquivo já convertido

		perguntas = dados.streams;
		// o arquivo tem várias listas, cada uma com um nome. ele escolhe a lista chamada "streams" (os artistas  deste jogo) e coloca ela na variável perguntas

	} catch (erro) {
	// CATCH = roda só se der erro no try. o "erro" guarda a descrição do problema
	// cai aqui se o arquivo não existir, se o nome estiver errado, se o json tiver erro (ex.: vírgula faltando) ou se o html foi aberto com duplo clique

		console.error(erro);
		// mostra o erro técnico no Console (F12), pra você descobrir o que deu errado

		return;
		// RETURN = encerra a função iniciar. o jogo não começa, porque não há artistas carregados

	}

	if (!perguntas || perguntas.length < TOTAL_RODADAS * 2) {
	// o ! significa "não". se não existe lista de perguntas OU tem menos de 10 artistas (5 rodadas x 2)

		console.error(`Preciso de pelo menos ${TOTAL_RODADAS * 2} artistas no perguntas.json.`);
		// mostra o aviso no Console (F12), já que não há mais um espaço na tela para ele

		return;
		// e para por aqui

	}

	botoes.forEach((botao, i) => botao.addEventListener('click', () => escolher(i)));
	// FOR EACH = repete para cada botão (A e B). o i é a posição dele: 0 = A, 1 = B
	// ADD EVENT LISTENER = "quando acontecer isso, rode aquilo". aqui: quando clicarem no botão, roda escolher(i)
	// o escolher(i) leva o i junto para saber QUAL botão foi clicado. sem isso, não seria possível saber se o usuário clicou no A ou no B e não conseguiria conferir se ele acertou
	// o () => na frente é necessário porque o escolher(i) tem parênteses: sem ele, rodaria agora em vez de esperar o clique

	botaoProxima.addEventListener('click', avancar);
	// quando clicarem no "Próxima", roda avancar
	// o navegador guarda a função e só a executa quando o jogador clicar. com parênteses, ela rodaria agora, antes de qualquer clique

	iniciarPartida();
	// com tudo pronto, começa a partida

}

// a função iniciar carrega o perguntas.json, liga os botões e começa a partida

iniciar();
// esta linha liga tudo: chama a função iniciar() assim que o arquivo carrega