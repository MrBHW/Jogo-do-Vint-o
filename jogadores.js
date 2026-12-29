/* CÓDIGOS DE ENTRADA. Este arquivo fica só no servidor: nunca coloque na pasta public. */
(function(x){typeof module==='object'?module.exports=x:window.JOGADORES=x})({
  admin:{codigo:'ADMBH',nome:'Roger'},
  jogadores:[
    {id:'gabriel',nome:'Gabriel',codigo:'GABS1',tema:'series'},
    {id:'rode',nome:'Rode',codigo:'RODEK',tema:'futebol'},
    {id:'hora',nome:'Hora',codigo:'HORA4',tema:'jogos'},
    {id:'sifao',nome:'Sifão',codigo:'SIFAO',tema:'filmes'},
    {id:'andre',nome:'André',codigo:'ANDRE',tema:'mito'},
    {id:'anthony',nome:'Anthony',codigo:'MATBL',tema:'mat'},
    {id:'gigante',nome:'Gigante',codigo:'JP067',tema:'mundo'},
    {id:'bruno',nome:'Bruno',codigo:'BRUNO',tema:'cg'}
  ],
  temas:{
    series:{nome:'Séries e Animações',cor:'#d30f34'},futebol:{nome:'Futebol',cor:'#2fb56b'},jogos:{nome:'Jogos',cor:'#ff7a1a'},
    filmes:{nome:'Filmes',cor:'#ffcf4d'},mito:{nome:'Mitologia',cor:'#0b45e0'},mat:{nome:'Matemática',cor:'#9b5cf0'},mundo:{nome:'Mundo',cor:'#ffffff'},cg:{nome:'Conhecimentos Gerais',cor:'#030b30'}
  }
});
