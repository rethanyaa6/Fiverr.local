// Very minimal grey and white map: land, water, main roads and a few area names.
// Streets: OpenStreetMap data, served by OpenFreeMap (no key needed).
(function(){
const roads=(id,classes,color,width,minzoom)=>({id,type:'line',source:'streets','source-layer':'transportation',minzoom,
  filter:['match',['get','class'],classes,true,false],layout:{'line-cap':'round','line-join':'round'},
  paint:{'line-color':color,'line-width':['interpolate',['exponential',1.4],['zoom'],...width]}});
const name=['coalesce',['get','name_en'],['get','name:latin'],['get','name']];
window.FL_STYLE={version:8,
 sources:{streets:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 layers:[
  {id:'land',type:'background',paint:{'background-color':'#fafafa'}},
  {id:'water',type:'fill',source:'streets','source-layer':'water',filter:['!=',['get','class'],'swimming_pool'],paint:{'fill-color':'#eaecee'}},
  roads('small',['minor'],'#f0f1f2',[13,.6,16,5],13),
  roads('medium',['secondary','tertiary'],'#ebecee',[12,.6,16,6],12),
  roads('main',['primary'],'#e6e8ea',[9,.5,12,1.4,16,8],10.5),
  roads('big',['motorway','trunk'],'#e0e2e5',[8,.8,12,2.2,16,10],8),
  {id:'areas',type:'symbol',source:'streets','source-layer':'place',minzoom:10.5,filter:['match',['get','class'],['suburb','town'],true,false],
   layout:{'text-field':name,'text-font':['Noto Sans Regular'],'text-size':11,'text-max-width':7,'text-padding':45},
   paint:{'text-color':'#a9acb2','text-halo-color':'#fafafa','text-halo-width':1.5}}
 ]};
})();
