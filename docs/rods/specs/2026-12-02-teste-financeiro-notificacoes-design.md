# Teste do Financeiro e tipagem das notificações

O teste de despesas realizadas registra o pagamento da parcela de estoque em uma data explícita dentro do período consultado, depois do pagamento da despesa operacional. Assim, a ordem, os filtros, a paginação e os totais podem ser verificados em qualquer data de execução.

O painel de notificações apresenta o meio de pagamento `legacy` como “Forma não registrada”, de acordo com o significado usado nas telas de histórico.

A validação inclui a suíte Go, a suíte de testes do frontend e a checagem de tipos do Nuxt.
