
        const mario = document.querySelector(".mario");
        const pipe = document.querySelector(".pipe");
        const bullet = document.querySelector('.bullet');
        const cogumelo = document.querySelector('.cogumelo');
        const scoreElement = document.querySelector('.score');
        const livesElement = document.querySelector('#lives-counter'); // Elemento de Vidas
        const clouds = document.querySelector('.clouds');
        const gameOverScreen = document.querySelector('.game-over-screen');
        const finalScoreElement = document.querySelector('#final-score');
        const restartButton = document.querySelector('#restart-button');
        const gameBoard = document.querySelector('.game-board');
        const boss = document.querySelector('.boss');
        const bossProjectile = document.querySelector('.boss-projectile');
        const marioProjectile = document.querySelector('.mario-projectile');
        const bossHealthBar = document.querySelector('.boss-health-bar');
        const bossHealthBarFill = document.querySelector('.boss-health-bar-fill');
        const winScreen = document.querySelector('#win-screen');
        const winScore = document.querySelector('#win-score');


        // Telas do Menu
        const mainMenu = document.querySelector('#main-menu');
        const playButton = document.querySelector('#play-button');
        const characterButton = document.querySelector('#character-button');
        const powersButton = document.querySelector('#powers-button');
        const creditsButton = document.querySelector('#credits-button');
        const characterSelectScreen = document.querySelector('#character-select');
        const backButton = document.querySelector('#back-button');
        const creditsScreen = document.querySelector('#credits-screen');
        const creditsBackButton = document.querySelector('#credits-back-button');
        const startScreen = document.querySelector('#start-screen');
        const nicknameInput = document.querySelector('#nickname');
        const startButton = document.querySelector('#start-button');
        const startBackButton = document.querySelector('#start-back-button');
        const powerSelectScreen = document.querySelector('#power-select');
        const powersBackButton = document.querySelector('#powers-back-button');

        // Seleção de Personagens e Poderes
        const characterOptions = document.querySelectorAll('.character-option');
        const powerOptions = document.querySelectorAll('#power-select .character-option');

        let selectedCharacter = 'mario';
        let bossHealth = 10; // NOVO: Vida do boss ajustada para 10
        let bulletHealth = 2; // NOVO: Vida da bala, 2 disparos para derrotá-la
        let bulletHits = 0; // Contador de acertos na bala

        var musicaMario = new Audio('./_media/trilhasonoramario.mp3');
        const jumpSound = new Audio('./_media/_sons/jump.mp3');
        
        let vida = 3; // Inicializando o sistema de vidas
        let score = 0;
        let playerNick = '';
        let loop;
        let scoreInterval;
        let bossShotInterval;
        let marioProjectileInFlight = false;
        let invincible = false; // Adiciona invencibilidade após ser atingido
        
        let powerup = 'fireball'; // Novo: Variável para controlar o poder do projétil (padrao 'fireball')

        const root = document.documentElement;

        const jump = () => {
            if (!mario.classList.contains('jump')) {
                mario.classList.add('jump');
                jumpSound.play();
                setTimeout(() => {
                    mario.classList.remove('jump');
                }, 500);
            }
        }

        const marioShoot = () => {
            if (!marioProjectileInFlight) {
                marioProjectileInFlight = true;
                marioProjectile.style.display = 'block';
                marioProjectile.style.left = `${mario.offsetLeft + mario.offsetWidth / 2}px`;
                marioProjectile.style.bottom = `${mario.offsetHeight / 2}px`;

                // NOVO: Altera o projétil com base no poder
                switch(powerup) {
                    case 'fireball':
                        marioProjectile.src = './_media/fireball.png';
                        break;
                    case 'star':
                        marioProjectile.src = './_media/star.png';
                        break;
                    case 'flower':
                        marioProjectile.src = './_media/flower.png';
                        break;
                    default:
                        marioProjectile.src = './_media/fireball.png';
                }

                marioProjectile.style.animation = 'mario-shot-animation 0.5s linear forwards';

                marioProjectile.addEventListener('animationend', () => {
                    marioProjectile.style.display = 'none';
                    marioProjectileInFlight = false;
                    marioProjectile.style.animation = 'none';
                }, { once: true });
            }
        };

        function salvarPontuacao(nomeJogador, pontuacaoFinal) {
            const dados = {
                name: nomeJogador,
                score: pontuacaoFinal
            };

            fetch('./_php/salvar_pontuacao.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(dados),
                })
                .then(response => response.ok ? response.json() : Promise.reject(response))
                .then(data => {
                    console.log('Resposta do PHP:', data.message);
                })
                .catch((error) => {
                    console.error('Ocorreu um erro na comunicação:', error);
                });
        }

        function endGame() {
            clearInterval(loop);
            clearInterval(scoreInterval);
            clearInterval(bossShotInterval);
            finalScoreElement.textContent = score;
            gameOverScreen.style.display = 'flex';
            musicaMario.pause();
            salvarPontuacao(playerNick, score);
        }

        function winGame() {
            clearInterval(loop);
            clearInterval(scoreInterval);
            clearInterval(bossShotInterval);
            winScore.textContent = score;
            winScreen.classList.remove('hidden');
            musicaMario.pause();
            salvarPontuacao(playerNick, score);
        }

        // --- Gerenciador de Estado do Jogo (Start / Game Over) ---
        function startGame() {
            pipe.style.animationPlayState = 'running';
            bullet.style.animationPlayState = 'running';
            boss.style.animationPlayState = 'running';
            bossHealthBar.style.display = 'block';
            document.querySelector('.lives').style.display = 'block';
            livesElement.textContent = vida; // Exibe a vida inicial

            scoreInterval = setInterval(() => {
                score++;
                scoreElement.textContent = score;
            }, 100);

            bossShotInterval = setInterval(() => {
                bossProjectile.style.display = 'block';
                bossProjectile.style.animation = 'boss-shot-animation 1.5s linear forwards';
            }, 2000);

            bossProjectile.addEventListener('animationend', () => {
                bossProjectile.style.display = 'none';
                bossProjectile.style.animation = 'none';
            });

            loop = setInterval(() => {
                musicaMario.play();
                const pipePosition = pipe.offsetLeft;
                const bulletPosition = bullet.offsetLeft;
                const bossProjectilePosition = bossProjectile.offsetLeft;
                const marioPosition = +window.getComputedStyle(mario).bottom.replace('px', '');

                // Colisão com o projétil do chefão
                if (bossProjectile.style.display === 'block') {
                    const marioLeft = mario.offsetLeft;
                    const marioRight = marioLeft + mario.offsetWidth;
                    const marioBottom = mario.offsetTop + mario.offsetHeight;
                    const marioTop = mario.offsetTop;

                    const bossProjectileLeft = bossProjectile.offsetLeft;
                    const bossProjectileRight = bossProjectileLeft + bossProjectile.offsetWidth;
                    const bossProjectileBottom = bossProjectile.offsetTop + bossProjectile.offsetHeight;
                    const bossProjectileTop = bossProjectile.offsetTop;

                    if (marioLeft <= bossProjectileRight && marioRight >= bossProjectileLeft && marioTop <= bossProjectileBottom && marioBottom >= bossProjectileTop) {
                        if (!invincible) {
                            vida--;
                            livesElement.textContent = vida;
                            invincible = true;
                            // Reseta animação do projétil do boss
                            bossProjectile.style.animation = 'none';
                            bossProjectile.style.display = 'none';
                            // Concede um pequeno período de invencibilidade
                            setTimeout(() => {
                                invincible = false;
                            }, 1000);

                            if (vida <= 0) {
                                mario.src = './_imagens/game-over.png';
                                mario.style.width = '75px';
                                mario.style.marginLeft = '50px';
                                endGame();
                            }
                        }
                    }
                }

                // Colisão com cano ou bala
                if ((pipePosition <= 120 && pipePosition > 0 && marioPosition < 80) || (bulletPosition <= 120 && bulletPosition > 0 && marioPosition < 80)) {
                    if (!invincible) {
                        vida--;
                        livesElement.textContent = vida;
                        invincible = true;
                        setTimeout(() => {
                            invincible = false;
                        }, 1000);
                        
                        // Reseta a posição dos inimigos e a animação
                        pipe.style.animation = 'none';
                        pipe.style.right = '-80px';
                        bullet.style.animation = 'none';
                        bullet.style.right = '-80px';
                        
                        void pipe.offsetWidth; // Força o reflow para reiniciar a animação
                        void bullet.offsetWidth; // Força o reflow
                        
                        pipe.style.animation = 'move-enemy var(--velocidade) infinite linear';
                        bullet.style.animation = 'move-enemy var(--velocidade) infinite linear';

                        if (vida <= 0) {
                            mario.src = './_imagens/game-over.png';
                            mario.style.width = '75px';
                            mario.style.marginLeft = '50px';
                            endGame();
                        }
                    }
                }

                if (marioProjectile.style.display === 'block') {
                    const marioProjectileLeft = marioProjectile.offsetLeft;
                    const marioProjectileRight = marioProjectileLeft + marioProjectile.offsetWidth;
                    const bossLeft = boss.offsetLeft;
                    const bulletPosition = bullet.offsetLeft;

                    // NOVO: Lógica de acerto em projétil do boss
                    if (marioProjectileRight >= bulletPosition && marioProjectileRight < bulletPosition + bullet.offsetWidth) {
                        bulletHits++;
                        if (bulletHits >= bulletHealth) {
                            bullet.style.animation = 'none';
                            bullet.style.right = '-80px';
                            void bullet.offsetWidth;
                            bullet.style.animation = 'move-enemy var(--velocidade) infinite linear';
                            bulletHits = 0;
                        }
                        marioProjectile.style.display = 'none';
                        marioProjectileInFlight = false;
                    }

                    // Lógica de acerto no boss
                    if (marioProjectileRight >= bossLeft) {
                        bossHealth -= 1;
                        bossHealthBarFill.style.width = `${bossHealth * 10}%`;
                        marioProjectile.style.display = 'none';
                        marioProjectileInFlight = false;

                        if (bossHealth <= 0) {
                            boss.style.display = 'none';
                            bossHealthBar.style.display = 'none';
                            winGame();
                        }
                    }
                }
            }, 10);
        }

        // --- Funções de Navegação do Menu ---
        playButton.addEventListener('click', () => {
            mainMenu.classList.add('hidden');
            startScreen.classList.remove('hidden');
        });

        characterButton.addEventListener('click', () => {
            mainMenu.classList.add('hidden');
            characterSelectScreen.classList.remove('hidden');
        });

        powersButton.addEventListener('click', () => {
            mainMenu.classList.add('hidden');
            powerSelectScreen.classList.remove('hidden');
        });

        backButton.addEventListener('click', () => {
            characterSelectScreen.classList.add('hidden');
            mainMenu.classList.remove('hidden');
        });
        
        powersBackButton.addEventListener('click', () => {
            powerSelectScreen.classList.add('hidden');
            mainMenu.classList.remove('hidden');
        });

        creditsButton.addEventListener('click', () => {
            mainMenu.classList.add('hidden');
            creditsScreen.classList.remove('hidden');
        });

        creditsBackButton.addEventListener('click', () => {
            creditsScreen.classList.add('hidden');
            mainMenu.classList.remove('hidden');
        });

        // Evento para seleção de personagem
        characterOptions.forEach(option => {
            option.addEventListener('click', () => {
                characterOptions.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                selectedCharacter = option.dataset.character;
                escolhaPersonagem(selectedCharacter);
                setTimeout(() => {
                    characterSelectScreen.classList.add('hidden');
                    mainMenu.classList.remove('hidden');
                }, 500);
            });
        });

        // Evento para seleção de poder
        powerOptions.forEach(option => {
            option.addEventListener('click', () => {
                powerOptions.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                powerup = option.dataset.power;
                setTimeout(() => {
                    powerSelectScreen.classList.add('hidden');
                    mainMenu.classList.remove('hidden');
                }, 500);
            });
        });

        // Lógica de início do jogo
        startButton.addEventListener('click', () => {
            const nick = nicknameInput.value.trim();
            if (nick) {
                playerNick = nick;
                startScreen.classList.add('hidden');
                startGame();
            } else {
                alert('Por favor, digite um nick para começar!');
            }
        });

        startBackButton.addEventListener('click', () => {
            startScreen.classList.add('hidden');
            mainMenu.classList.remove('hidden');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'ArrowUp') {
                jump();
            }
            if (e.key.toLowerCase() === 'm') {
                marioShoot();
            }
        });

        function escolhaPersonagem(personagem) {
            switch (personagem) {
                case "mario":
                    mario.src = './_media/mario.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_mario.jpg')";
                    gameBoard.style.backgroundRepeat = "no-repeat";
                    break;
                case "sonic":
                    mario.src = './_media/sonic.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_sonic.jpg')";
                    break;
                case "megaman":
                    mario.src = './_media/megaman.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_megaman.png')";
                    break;
                case "link":
                    mario.src = './_media/link.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_zelda.jpg')";
                    break;
                case "goku":
                    mario.src = './_media/goku.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_goku.jpg')";
                    break;
                case "jotaro":
                    mario.src = './_media/jotaro.gif';
                    mario.style.transform = 'scaleX(+1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo jojo.jpg')";
                    break;
                case "hollow":
                    mario.src = './_media/hollow.gif';
                    mario.style.transform = 'scaleX(-1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo hollow knight.jpg')";
                    break;
                case "hornet":
                    mario.src = './_media/hornet.gif';
                    mario.style.transform = 'scaleX(-1)';
                    gameBoard.style.backgroundImage = "url('./_imagens/fundo_hollow.png')";
                    break;
                default:
                    mario.src = './_media/mario.gif';
                    gameBoard.style.backgroundImage = "url('./_imagens/cenarioMario.png')";
                    break;
            }
        }