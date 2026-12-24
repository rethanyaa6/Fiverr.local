// Minimal grey and white street map. Streets: OpenStreetMap data, served by OpenFreeMap (no key needed).
(function(){
const line=(id,classes,color,width,extra)=>Object.assign({id,type:'line',source:'streets','source-layer':'transportation',
  filter:['match',['get','class'],classes,true,false],layout:{'line-cap':'round','line-join':'round'},
  paint:{'line-color':color,'line-width':['interpolate',['exponential',1.4],['zoom'],...width]}},extra);
const name=['coalesce',['get','name_en'],['get','name:latin'],['get','name']];
const text=(id,layer,filter,size,color,extra)=>Object.assign({id,type:'symbol',source:'streets','source-layer':layer,filter,
  layout:{'text-field':name,'text-font':['Noto Sans Regular'],'text-size':size,'text-max-width':7,'text-padding':12},
  paint:{'text-color':color,'text-halo-color':'#fff','text-halo-width':1.4}},extra);
const big=['motorway','trunk'], main=['primary','secondary'], mid=['tertiary'], small=['minor','service'];
window.FL_STYLE={version:8,
 sources:{streets:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 layers:[
  {id:'land',type:'background',paint:{'background-color':'#f5f5f6'}},
  {id:'park',type:'fill',source:'streets','source-layer':'park',paint:{'fill-color':'#eeeff0'}},
  {id:'wood',type:'fill',source:'streets','source-layer':'landcover',filter:['match',['get','class'],['wood','grass'],true,false],paint:{'fill-color':'#eeeff0'}},
  {id:'water',type:'fill',source:'streets','source-layer':'water',paint:{'fill-color':'#dfe1e4'}},
  {id:'river',type:'line',source:'streets','source-layer':'waterway',filter:['==',['get','class'],'river'],paint:{'line-color':'#dfe1e4','line-width':1.5}},
  {id:'building',type:'fill',source:'streets','source-layer':'building',minzoom:14.5,paint:{'fill-color':'#ececee'}},
  line('rail',['rail','transit'],'#dcdde0',[10,.4,16,1.5],{minzoom:11}),
  line('small',small,'#fff',[12,.4,16,7],{minzoom:12}),
  line('midEdge',mid,'#e4e5e8',[11,.6,16,12],{minzoom:11}),
  line('mainEdge',main,'#dcdde1',[9,.8,16,16]),
  line('bigEdge',big,'#d0d2d6',[8,1.2,16,20]),
  line('mid',mid,'#fff',[11,.3,16,10],{minzoom:11.5}),
  line('main',main,'#fff',[9,.3,16,14],{minzoom:10.5}),
  line('big',big,'#fff',[8,.4,16,17],{minzoom:10}),
  text('streetNames','transportation_name',['match',['get','class'],['motorway','trunk','primary','secondary'],true,false],10.5,'#a3a6ac',
   {minzoom:13.5,layout:{'text-field':name,'text-font':['Noto Sans Regular'],'text-size':10.5,'symbol-placement':'line','symbol-spacing':400}}),
  text('areas','place',['match',['get','class'],['suburb','quarter','neighbourhood'],true,false],11,'#8d9097',{minzoom:11.5}),
  text('towns','place',['match',['get','class'],['town','village'],true,false],11.5,'#8d9097',{maxzoom:14}),
  text('city','place',['==',['get','class'],'city'],14,'#74777e',{maxzoom:11.5})
 ]};
})();
