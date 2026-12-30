# Aliados à Vista (PF2e)

Módulo de Foundry VTT para Pathfinder 2e. Ao passar o mouse ou clicar em um token, mostra
vida, CA, salvamentos (Fortitude, Reflexos e Vontade) e percepção. As informações ficam em
volta do token: nome acima, CA e percepção à direita, vida e salvamentos abaixo. CA e percepção
passam para a esquerda se houver outro token à direita.

- **Passar o mouse:** mostra o status enquanto o mouse estiver sobre o token.
- **Clicar:** fixa o status e mostra também as condições ativas.
- **Jogadores** veem os próprios personagens e os aliados do grupo. Inimigos nunca aparecem.
- **O mestre** vê tudo, inclusive monstros, perigos e veículos.
- Condições de NPCs aliados seguem a opção do PF2e que as mantém em segredo.
- Para fechar o status fixo, clique de novo no token ou em um espaço vazio do mapa.
- **Com o módulo Mesa 3D aberto** (0.18.0 ou mais nova), o status acompanha o token também na visão 3D.

## Opções

| Opção | Quem define | Padrão |
| --- | --- | --- |
| Quando mostrar o status | cada pessoa | ao passar o mouse ou clicar |
| Espera ao passar o mouse | cada pessoa | 150 ms |
| Jogadores veem o status de NPCs aliados | mestre | ligado |

Quem é aliado vem do campo "aliança" da ficha do PF2e.

## Instalação

1. Na tela inicial do Foundry, abra **Módulos** (*Add-on Modules*) e clique em **Instalar Módulo** (*Install Module*).
2. Cole este endereço no campo **URL do Manifesto** (*Manifest URL*), no rodapé da janela, e clique em **Instalar**:

   ```
   https://github.com/felipsimoes/aliados-a-vista/releases/latest/download/module.json
   ```

3. Entre em um mundo de Pathfinder 2e, abra **Gerenciar Módulos** (*Manage Modules*) e ative **Aliados à Vista (PF2e)**.

As próximas versões aparecem no próprio Foundry, em **Atualizar** (*Update*).

Sem usar o endereço: baixe o `module.zip` da [última versão](https://github.com/felipsimoes/aliados-a-vista/releases/latest) e extraia o
conteúdo em `Data/modules/pf2e-status-aliados`. O nome da pasta precisa ser esse.

Requer Foundry VTT 13 ou mais novo e o sistema Pathfinder 2e. Desenvolvido no Foundry 14; não foi testado no 13.

## English

Shows HP, AC, saves, perception and conditions around a token on hover or click in Pathfinder 2e.
Players see their allies; the GM also sees monsters. Install it by pasting the manifest URL above
into **Add-on Modules → Install Module → Manifest URL**. The interface is available in English and
Brazilian Portuguese.
