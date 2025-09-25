document.addEventListener('DOMContentLoaded', () => {
    const conversationDisplay = document.getElementById('conversation-display');
    const choicesArea = document.getElementById('choices-area');
    const restartButton = document.getElementById('restart-button');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    // Preços dos serviços
    const servicos = {
        "Corte de Cabelo": 40,
        "Barba": 30,
        "Combo Corte + Barba": 60,
        "Hidratação Capilar": 50,
        "Massagem com Toalha Quente": 35
    };

    // Etapas de agendamento
    let agendamento = {
        nome: "",
        telefone: "",
        servico: "",
        barbeiro: "",
        data: "",
        horario: ""
    };

    const conversationNodes = {
        'start': {
            message: '💈 Bem-vindo(a) à nossa Barbearia! O que você gostaria de fazer hoje?',
            choices: [
                { text: 'Agendar Horário', nextNodeId: 'nome' },
                { text: 'Conhecer Serviços', nextNodeId: 'servicos_info' },
                { text: 'Falar com atendente', nextNodeId: 'human_agent' }
            ]
        },

        // ----- INÍCIO DO FLUXO DE AGENDAMENTO -----
        'nome': {
            message: '🧑 Antes de começar, digite seu nome:',
            choices: []
        },
        'telefone': {
            message: '📱 Agora informe seu número de WhatsApp:',
            choices: []
        },
        'escolher_servico': {
            message: '✂️ Qual serviço você deseja agendar?',
            choices: [
                { text: 'Corte de Cabelo', nextNodeId: 'barbeiro' },
                { text: 'Barba', nextNodeId: 'barbeiro' },
                { text: 'Combo Corte + Barba', nextNodeId: 'barbeiro' },
                { text: 'Hidratação Capilar', nextNodeId: 'barbeiro' },
                { text: 'Massagem com Toalha Quente', nextNodeId: 'barbeiro' }
            ]
        },
        'barbeiro': {
            message: '💈 Escolha o barbeiro:',
            choices: [] // será preenchido dinamicamente
        },
        'data_horario': {
            message: '📅 Escolha a data e o horário:',
            choices: []
        },
        'confirmacao': {
            message: '✅ Confirme seu agendamento:',
            choices: []
        },

        // ----- SERVIÇOS INFO -----
        'servicos_info': {
            message: '📋 Trabalhamos com: Corte de Cabelo, Barba, Combo, Hidratação Capilar e Massagem. Deseja agendar agora?',
            choices: [
                { text: 'Sim, agendar', nextNodeId: 'nome' },
                { text: 'Voltar ao início', nextNodeId: 'start' }
            ]
        },

        // ----- HUMANO -----
        'human_agent': {
            message: '📞 Vou te transferir para um atendente. Por favor, aguarde...',
            choices: [
                { text: 'Ok, aguardando...', nextNodeId: 'end_conversation' }
            ]
        },

        // ----- FINAL -----
        'end_conversation': {
            message: 'Obrigado pela visita à nossa barbearia 💈. Até a próxima!',
            choices: [
                { text: 'Iniciar nova conversa', nextNodeId: 'start' }
            ]
        }
    };

    let currentNodeId = 'start';

    function addMessageToDisplay(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        messageDiv.textContent = text;
        conversationDisplay.appendChild(messageDiv);
        conversationDisplay.scrollTop = conversationDisplay.scrollHeight;
    }

    function displayNode(nodeId) {
        const node = conversationNodes[nodeId];
        if (!node) {
            addMessageToDisplay('Erro: opção não encontrada.', 'bot');
            choicesArea.innerHTML = '';
            return;
        }

        addMessageToDisplay(node.message, 'bot');
        choicesArea.innerHTML = '';

        // Etapas especiais do fluxo
        if (nodeId === 'nome') {
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = "Digite seu nome";
            input.classList.add('choice-input');

            const btn = document.createElement('button');
            btn.textContent = 'Confirmar';
            btn.classList.add('choice-button');

            btn.addEventListener('click', () => {
                if (!input.value.trim()) {
                    alert("Digite seu nome.");
                    return;
                }
                agendamento.nome = input.value.trim();
                addMessageToDisplay(`Meu nome é ${agendamento.nome}`, 'user');
                displayNode('telefone');
            });

            choicesArea.appendChild(input);
            choicesArea.appendChild(btn);
        }
        else if (nodeId === 'telefone') {
            const input = document.createElement('input');
            input.type = 'tel';
            input.placeholder = "Ex: (11) 99999-9999";
            input.classList.add('choice-input');

            const btn = document.createElement('button');
            btn.textContent = 'Confirmar';
            btn.classList.add('choice-button');

            btn.addEventListener('click', () => {
                if (!input.value.trim()) {
                    alert("Digite seu telefone.");
                    return;
                }
                agendamento.telefone = input.value.trim();
                addMessageToDisplay(`Meu número é ${agendamento.telefone}`, 'user');
                displayNode('escolher_servico');
            });

            choicesArea.appendChild(input);
            choicesArea.appendChild(btn);
        }
        else if (nodeId === 'escolher_servico') {
            node.choices.forEach(choice => {
                const button = document.createElement('button');
                button.classList.add('choice-button');
                button.textContent = choice.text;
                button.addEventListener('click', () => {
                    agendamento.servico = choice.text;
                    addMessageToDisplay(choice.text, 'user');
                    displayNode('barbeiro');
                });
                choicesArea.appendChild(button);
            });
        }
        else if (nodeId === 'barbeiro') {
            const barberSelect = document.createElement('select');
            barberSelect.classList.add('choice-input');
            ['João ✂️', 'Carlos 💈', 'Marcos 🧔'].forEach(b => {
                const opt = document.createElement('option');
                opt.value = b;
                opt.textContent = b;
                barberSelect.appendChild(opt);
            });

            const btn = document.createElement('button');
            btn.textContent = 'Confirmar Barbeiro';
            btn.classList.add('choice-button');

            btn.addEventListener('click', () => {
                agendamento.barbeiro = barberSelect.value;
                addMessageToDisplay(`Quero ser atendido por ${agendamento.barbeiro}`, 'user');
                displayNode('data_horario');
            });

            choicesArea.appendChild(barberSelect);
            choicesArea.appendChild(btn);
        }
        else if (nodeId === 'data_horario') {
            const dateInput = document.createElement('input');
            dateInput.type = 'date';
            dateInput.classList.add('choice-input');

            const timeInput = document.createElement('input');
            timeInput.type = 'time';
            timeInput.classList.add('choice-input');

            const btn = document.createElement('button');
            btn.textContent = 'Confirmar Data e Hora';
            btn.classList.add('choice-button');

            btn.addEventListener('click', () => {
                if (!dateInput.value || !timeInput.value) {
                    alert("Selecione data e horário.");
                    return;
                }
                agendamento.data = dateInput.value;
                agendamento.horario = timeInput.value;
                addMessageToDisplay(`Dia ${agendamento.data} às ${agendamento.horario}`, 'user');
                displayNode('confirmacao');
            });

            choicesArea.appendChild(dateInput);
            choicesArea.appendChild(timeInput);
            choicesArea.appendChild(btn);
        }
        else if (nodeId === 'confirmacao') {
            const preco = servicos[agendamento.servico] || 0;
            addMessageToDisplay(
                `📋 Resumo: 
                Nome: ${agendamento.nome}
                Telefone: ${agendamento.telefone}
                Serviço: ${agendamento.servico}
                Barbeiro: ${agendamento.barbeiro}
                Data: ${agendamento.data}
                Hora: ${agendamento.horario}
                💵 Preço: R$${preco},00`, 'bot'
            );

            const confirmarBtn = document.createElement('button');
            confirmarBtn.textContent = '✅ Confirmar Agendamento';
            confirmarBtn.classList.add('choice-button');
            confirmarBtn.addEventListener('click', () => {
                addMessageToDisplay('Agendamento confirmado! Até breve 💈🔥', 'bot');
                displayNode('end_conversation');
            });

            const voltarBtn = document.createElement('button');
            voltarBtn.textContent = 'Voltar ao início';
            voltarBtn.classList.add('choice-button');
            voltarBtn.addEventListener('click', () => displayNode('start'));

            choicesArea.appendChild(confirmarBtn);
            choicesArea.appendChild(voltarBtn);
        }
        else {
            node.choices.forEach(choice => {
                const button = document.createElement('button');
                button.classList.add('choice-button');
                button.textContent = choice.text;
                button.addEventListener('click', () => handleChoice(choice.text, choice.nextNodeId));
                choicesArea.appendChild(button);
            });
        }
    }

    function handleChoice(choiceText, nextNodeId) {
        addMessageToDisplay(choiceText, 'user');
        currentNodeId = nextNodeId;
        displayNode(currentNodeId);
    }

    function restartConversation() {
        if (confirm('Deseja reiniciar a conversa?')) {
            conversationDisplay.innerHTML = '';
            agendamento = { nome: "", telefone: "", servico: "", barbeiro: "", data: "", horario: "" };
            addMessageToDisplay('💈 Bem-vindo(a) à nossa Barbearia!', 'bot');
            currentNodeId = 'start';
            displayNode(currentNodeId);
        }
    }

    restartButton.addEventListener('click', restartConversation);
    closeMessageBtn.addEventListener('click', () => messageBox.style.display = 'none');
    messageBox.addEventListener('click', (e) => { if (e.target === messageBox) messageBox.style.display = 'none'; });

    displayNode(currentNodeId);
});
