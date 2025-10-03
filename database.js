// Array principal de objetos que simulam o conteúdo (Filmes e Séries)
let contents = [
    {
        id: 1,
        tipo: 'serie', 
        categoria: 'Destaque', 
        titulo: 'DEXTER',
        sinopse: 'Um analista forense de dia, um serial killer de justiceiro à noite. Dexter Morgan caça assassinos que escaparam do sistema judicial.',
        capa: 'assets/dexter_capa.jpg', // Altere para seu asset
        trailer_url: 'dQw4w9WgXcQ', // ID do YouTube
        elenco: 'Michael C. Hall, Jennifer Carpenter',
        ano: 2006,
        classificacao: 18,
        isHero: true, 
        episodes: [
            { ep: 1, title: 'Episódio 1 - Piloto', video_id: 'dQw4w9WgXcQ' }, 
            { ep: 2, title: 'Episódio 2 - Crocodilos', video_id: 'wEw9Hiu2zVY' },
            { ep: 3, title: 'Episódio 3 - Poços Profundos', video_id: 'PKzLrZCbxBY' }
        ]
    },
    {
        id: 2,
        tipo: 'filme',
        categoria: 'Novidades',
        titulo: 'A Vingança do Hacker',
        sinopse: 'Um hacker se vinga de uma corporação maligna expondo seus segredos na internet. Suspense tecnológico.',
        capa: 'assets/hacker_capa.jpg', // Altere para seu asset
        trailer_url: 'wEw9Hiu2zVY',
        elenco: 'Nome do Ator, Outro Ator',
        ano: 2024,
        classificacao: 16,
        isHero: false
    },
    {
        id: 3,
        tipo: 'serie',
        categoria: 'Séries de Crime',
        titulo: 'Entre Laços',
        sinopse: 'Uma história emocionante sobre família e segredos do passado.',
        capa: 'assets/entrelacos_capa.jpg', // Altere para seu asset
        trailer_url: 'PKzLrZCbxBY',
        elenco: 'Ator Principal',
        ano: 2023,
        classificacao: 12,
        isHero: false,
        episodes: [
            { ep: 1, title: 'Episódio 1', video_id: 'dQw4w9WgXcQ' },
        ]
    },
];

// Chaves de acesso válidas
let accessKeys = [
    { id: 1, key: 'AAAA-BBBB-CCCC-DDDD' }, // Chave de Teste Padrão
    { id: 2, key: 'EEEE-FFFF-GGGG-HHHH' }
];

// Perfis de usuário
let userProfiles = [
    { id: 1, name: 'Victor', icon: 'assets/profile1.png' }, 
    { id: 2, name: 'Cesar', icon: 'assets/profile2.png' },
    { id: 3, name: 'Convidado', icon: 'assets/profile3.png' }
];