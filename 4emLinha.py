import os
import random

import math
import copy

def avaliar_tabuleiro(tabuleiro):
    pontuacao = 0
    # Domínio do centro (dá 3 pontos para cada peça da IA na coluna do meio)
    coluna_central = [tabuleiro[i][3] for i in range(6)]
    pontos_centro = coluna_central.count('2')
    pontuacao += pontos_centro * 3
    
    # Você pode melhorar isso depois ensinando ela a reconhecer 2 ou 3 peças alinhadas!
    return pontuacao

# 1. Esta é a função que o main vai chamar
# Atualizamos a chamada principal para incluir o Alpha e Beta iniciais
def escolha_ia_inteligente(tabuleiro, profundidade):
    melhor_pontuacao = -math.inf
    coluna_ideal = random.choice([c for c in range(7) if coluna_valida(tabuleiro, c)])

    for col in range(7):
        if coluna_valida(tabuleiro, col):
            temp_tabuleiro = copy.deepcopy(tabuleiro)
            fazer_jogada_simulada(temp_tabuleiro, col, 2) 
            
            # AQUI: Adicionamos -infinito (Alpha) e +infinito (Beta)
            pontuacao = minimax(temp_tabuleiro, profundidade - 1, False, -math.inf, math.inf)
            
            if pontuacao > melhor_pontuacao:
                melhor_pontuacao = pontuacao
                coluna_ideal = col
                
    return coluna_ideal


# Esqueleto do Minimax AGORA COM ALPHA E BETA
def minimax(tabuleiro, profundidade, maximizando_jogador, alpha, beta):
    
    vitoria = verificador(tabuleiro)
    if vitoria == 2: 
        return 100000000 
    elif vitoria == 1: 
        return -100000000
    elif profundidade == 0:
        return avaliar_tabuleiro(tabuleiro) 

    # TURNO DA IA (MAX)
    if maximizando_jogador:
        maior_pontuacao = -math.inf 
        
        for coluna in range(7):
            if coluna_valida(tabuleiro, coluna):
                tabuleiro_temporario = copy.deepcopy(tabuleiro)
                fazer_jogada_temp(tabuleiro_temporario, coluna, 2)
                
                # Passa o alpha e beta para o próximo nível
                pontuacao = minimax(tabuleiro_temporario, profundidade - 1, False, alpha, beta)
                
                if pontuacao > maior_pontuacao:
                    maior_pontuacao = pontuacao
                
                # -------- A MAGIA DA PODA AQUI --------
                alpha = max(alpha, pontuacao)
                if beta <= alpha:
                    break # Corta o loop! Achamos uma refutação.
                # --------------------------------------
                    
        return maior_pontuacao

    # TURNO DO HUMANO (MIN)
    else:
        menor_pontuacao = math.inf 
        
        for coluna in range(7):
            if coluna_valida(tabuleiro, coluna):
                tabuleiro_temporario = copy.deepcopy(tabuleiro)
                fazer_jogada_temp(tabuleiro_temporario, coluna, 1) 
                
                # Passa o alpha e beta para o próximo nível
                pontuacao = minimax(tabuleiro_temporario, profundidade - 1, True, alpha, beta)
                
                if pontuacao < menor_pontuacao:
                    menor_pontuacao = pontuacao
                
                # -------- A MAGIA DA PODA AQUI --------
                beta = min(beta, pontuacao)
                if beta <= alpha:
                    break # Corta o loop! A IA não vai deixar o humano chegar nesse cenário.
                # --------------------------------------
                    
        return menor_pontuacao

# Verifica se a coluna ainda tem espaço (olhando a linha do topo, índice 0)
def coluna_valida(tabuleiro, col):
    return tabuleiro[0][col] == '-'

# Coloca a peça no tabuleiro imaginário da IA sem imprimir nada na tela
def fazer_jogada_temp(tabuleiro, col, jogador):
    char_jogador = str(jogador)
    for j in range(5, -1, -1):
        if tabuleiro[j][col] == '-':
            tabuleiro[j][col] = char_jogador
            break

# Para a primeira versão não dar erro, vamos usar a mesma função para os dois nomes que usamos
fazer_jogada_simulada = fazer_jogada_temp

def matriz(marca):
    print("\t1\t2\t3\t4\t5\t6\t7\n")
    for linha in marca:
        # Junta os elementos da linha com tabulações e imprime
        print("\t" + "\t".join(linha))

def fazer_jogada(marca, numero_jogador):
    char_jogador = str(numero_jogador)
    
    while True:
        try:
            if numero_jogador == 1:
                escolha = input(f"Jogador {numero_jogador}, escolha uma coluna (1-7): ")
                i = int(escolha) - 1
                print()
            else:
                print("\n\tA IA está pensando...\t")
                # A IA já devolve o índice correto (0 a 6)
                i = escolha_ia_inteligente(marca, 6) 
                print(f"\nA IA escolheu a coluna {i + 1}\n")

            # Verifica se a coluna está fora dos limites
            if i < 0 or i > 6:
                print("\tjogue em uma coluna aceitavel! ENTRE 1 E 7??\t")
                continue

            # Tenta colocar a peça na posição mais baixa disponível
            coluna_cheia = True
            for j in range(5, -1, -1):
                if marca[j][i] == '-':
                    marca[j][i] = char_jogador
                    coluna_cheia = False
                    break
            
            if coluna_cheia:
                # Se a IA tentar jogar em coluna cheia por algum bug, ela tenta de novo
                if numero_jogador == 1:
                    print("\tEsta coluna ja esta cheia! Jogue em uma coluna aceitavel.\t")
            else:
                break 

        except ValueError:
            print("\n\tEntrada invalida! Por favor, digite um numero inteiro.\t")

def verificador(marcador):
    # Verificação Horizontal
    for i in range(6):
        for j in range(4):
            if (marcador[i][j] == '1' and marcador[i][j + 1] == '1' and 
                marcador[i][j + 2] == '1' and marcador[i][j + 3] == '1'):
                return 1
            if (marcador[i][j] == '2' and marcador[i][j + 1] == '2' and 
                marcador[i][j + 2] == '2' and marcador[i][j + 3] == '2'):
                return 2

    # Verificação Vertical
    for i in range(3):
        for j in range(7):
            if (marcador[i][j] == '1' and marcador[i + 1][j] == '1' and 
                marcador[i + 2][j] == '1' and marcador[i + 3][j] == '1'):
                return 1
            if (marcador[i][j] == '2' and marcador[i + 1][j] == '2' and 
                marcador[i + 2][j] == '2' and marcador[i + 3][j] == '2'):
                return 2

    # Verificação Diagonal (Cima-Esquerda para Baixo-Direita)
    for i in range(3):
        for j in range(4):
            if (marcador[i][j] == '1' and marcador[i + 1][j + 1] == '1' and 
                marcador[i + 2][j + 2] == '1' and marcador[i + 3][j + 3] == '1'):
                return 1
            if (marcador[i][j] == '2' and marcador[i + 1][j + 1] == '2' and 
                marcador[i + 2][j + 2] == '2' and marcador[i + 3][j + 3] == '2'):
                return 2

    # Verificação Diagonal (Cima-Direita para Baixo-Esquerda)
    for i in range(3):
        for j in range(3, 7):
            if (marcador[i][j] == '1' and marcador[i + 1][j - 1] == '1' and 
                marcador[i + 2][j - 2] == '1' and marcador[i + 3][j - 3] == '1'):
                return 1
            if (marcador[i][j] == '2' and marcador[i + 1][j - 1] == '2' and 
                marcador[i + 2][j - 2] == '2' and marcador[i + 3][j - 3] == '2'):
                return 2

    return 0

def main():
    # Cria a matriz 6x7 preenchida com '-'
    marcador = [['-' for _ in range(7)] for _ in range(6)]
    
    matriz(marcador)
    jogador = 1
    vitoria = 0

    while vitoria == 0:
        fazer_jogada(marcador, jogador)
        
        # Alterna o jogador
        jogador = 2 if jogador == 1 else 1

        os.system('cls' if os.name == 'nt' else 'clear')
        
        matriz(marcador)
        vitoria = verificador(marcador)

        if vitoria == 1:
            print("\nJogador 1 venceu!\n")
        elif vitoria == 2:
            print("\nJogador 2 venceu!\n")

if __name__ == "__main__":
    main()