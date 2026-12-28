# Revisoes feitas (5 passadas)

1. Regra de chamada: preferencial puro travava a fila comum; virou 2 comuns x 1 preferencial, com teste da ordem exata.
2. Posicao/espera: primeira versao contava a ordem de chegada, nao a de chamada; corrigido simulando a chamada sem alterar a fila.
3. Tempo estimado fixo era chute permanente; agora aprende com a duracao real dos atendimentos.
4. Faltou/cancelou: quem falta volta uma unica vez para o fim da categoria, sem furar quem esperou.
5. Perda de estado ao reiniciar: exportar/importar JSON preserva fila, contador de senhas e historico; validacao de entrada adicionada.
