/** Base local de recetas sencillas. Cantidades para una ración base; el generador las escala. */
export type Slot = 'desayuno' | 'comida' | 'merienda' | 'cena' | 'snack'
export type Etiqueta = 'alta-proteina' | 'rapida' | 'sin-coccion' | 'pre-entreno' | 'post-entreno' | 'tupper'

export interface Receta {
  id: string
  nombre: string
  slots: Slot[]
  minutos: number
  ingredientes: [string, number][]
  pasos: string[]
  etiquetas: Etiqueta[]
}

const r = (id: string, nombre: string, slots: Slot[], minutos: number, ingredientes: [string, number][], pasos: string[], etiquetas: Etiqueta[] = []): Receta =>
  ({ id, nombre, slots, minutos, ingredientes, pasos, etiquetas })

const D: Slot[] = ['desayuno']
const DM: Slot[] = ['desayuno', 'merienda']
const MS: Slot[] = ['merienda', 'snack']
const C: Slot[] = ['comida']
const CC: Slot[] = ['comida', 'cena']
const N: Slot[] = ['cena']

export const RECETAS: Receta[] = [
  // ---------- Desayunos ----------
  r('porridge-proteico', 'Porridge de avena con proteína y plátano', D, 8, [['avena', 60], ['leche', 200], ['whey', 25], ['platano', 100]],
    ['Calienta la avena con la leche 3-4 min removiendo.', 'Aparta del fuego y mezcla la proteína.', 'Añade el plátano en rodajas.'], ['alta-proteina', 'pre-entreno']),
  r('tostadas-huevo', 'Tostadas con huevos revueltos y tomate', D, 8, [['pan', 60], ['huevo', 110], ['claras', 100], ['tomate', 60], ['aceite', 5]],
    ['Tuesta el pan y úntalo con tomate rallado.', 'Bate huevos y claras y cuájalos en sartén con unas gotas de aceite.', 'Sirve encima de las tostadas.'], ['alta-proteina', 'rapida']),
  r('skyr-avena-frutos', 'Skyr con avena, frutos rojos y nueces', DM, 3, [['skyr', 250], ['avena', 40], ['frutos-rojos', 80], ['nueces', 10]],
    ['Pon el skyr en un bol.', 'Añade avena, frutos rojos y nueces troceadas.'], ['alta-proteina', 'rapida', 'sin-coccion']),
  r('tortitas-avena', 'Tortitas de avena y claras', D, 12, [['avena', 50], ['claras', 150], ['platano', 60], ['miel', 10]],
    ['Tritura avena, claras y plátano.', 'Haz tortitas en sartén antiadherente a fuego medio, 2 min por lado.', 'Sirve con un hilo de miel.'], ['alta-proteina']),
  r('tostada-pavo-queso', 'Tostadas de pavo y queso fresco', D, 5, [['pan', 60], ['fiambre-pavo', 60], ['burgos', 60], ['tomate', 60]],
    ['Tuesta el pan.', 'Pon tomate en rodajas, queso fresco y pavo.'], ['rapida', 'sin-coccion']),
  r('overnight-oats', 'Avena nocturna con cacao y proteína', D, 5, [['avena', 50], ['leche', 180], ['whey', 25], ['cacao', 5], ['platano', 60]],
    ['La noche antes, mezcla todo menos el plátano en un tarro.', 'Por la mañana añade el plátano en rodajas.'], ['alta-proteina', 'sin-coccion']),
  r('tortilla-francesa-pan', 'Tortilla francesa con pan y fruta', D, 6, [['huevo', 110], ['claras', 60], ['pan', 60], ['naranja', 130]],
    ['Bate huevos y claras con sal.', 'Cuaja la tortilla en sartén caliente.', 'Acompaña con pan y una naranja.'], ['rapida']),
  r('batido-desayuno', 'Batido de plátano, avena y proteína', DM, 3, [['leche', 250], ['avena', 40], ['whey', 30], ['platano', 120], ['cacahuete', 10]],
    ['Bate todo en la batidora 30 segundos.'], ['alta-proteina', 'rapida', 'sin-coccion', 'pre-entreno']),
  r('yogur-griego-miel', 'Yogur griego con miel, nueces y kiwi', DM, 3, [['griego', 125], ['batido', 150], ['miel', 10], ['nueces', 10], ['kiwi', 75]],
    ['Mezcla el yogur con el queso batido.', 'Añade kiwi troceado, nueces y la miel.'], ['rapida', 'sin-coccion']),
  r('tostada-aguacate-huevo', 'Tostada de aguacate con huevo', D, 10, [['pan', 60], ['aguacate', 50], ['huevo', 110], ['fiambre-pavo', 30]],
    ['Cuece o haz a la plancha los huevos.', 'Machaca el aguacate sobre el pan tostado.', 'Pon pavo y huevo encima.'], ['alta-proteina']),
  r('requeson-frutos', 'Requesón con frutos rojos y avena', DM, 3, [['requeson', 200], ['frutos-rojos', 100], ['avena', 30], ['miel', 5]],
    ['Mezcla todo en un bol.'], ['alta-proteina', 'rapida', 'sin-coccion']),
  r('wrap-desayuno', 'Wrap de huevo, pavo y espinacas', D, 8, [['wrap', 60], ['huevo', 55], ['claras', 100], ['fiambre-pavo', 30], ['espinacas', 30]],
    ['Revuelve huevo y claras con las espinacas.', 'Rellena la tortilla con el revuelto y el pavo y enrolla.'], ['alta-proteina', 'rapida']),
  r('tostadas-cacahuete-platano', 'Tostadas con crema de cacahuete y plátano + skyr', D, 4, [['pan', 60], ['cacahuete', 15], ['platano', 100], ['skyr', 150]],
    ['Unta el pan con la crema de cacahuete.', 'Pon el plátano en rodajas.', 'Acompaña con el skyr.'], ['rapida', 'sin-coccion', 'pre-entreno']),
  r('tortilla-avena-salada', 'Tortilla de claras con avena y jamón', D, 8, [['claras', 200], ['avena', 40], ['jamon', 30], ['tomate', 60]],
    ['Mezcla claras y avena.', 'Cuaja en sartén y añade el jamón al final.', 'Sirve con tomate.'], ['alta-proteina']),

  // ---------- Comidas ----------
  r('pollo-arroz-brocoli', 'Pollo a la plancha con arroz y brócoli', C, 20, [['pollo', 170], ['arroz', 80], ['brocoli', 150], ['aceite', 10]],
    ['Cuece el arroz 15 min.', 'Cuece el brócoli al vapor o microondas 5 min.', 'Haz el pollo a la plancha con sal y pimienta.', 'Aliña con el aceite.'], ['alta-proteina', 'tupper']),
  r('pasta-bolonesa', 'Pasta con boloñesa de ternera', C, 20, [['pasta', 90], ['ternera', 150], ['triturado', 150], ['cebolla', 50], ['aceite', 5]],
    ['Cuece la pasta.', 'Sofríe la cebolla, añade la carne y dórala.', 'Agrega el tomate y cocina 8 min.', 'Mezcla con la pasta.'], ['alta-proteina', 'tupper']),
  r('lentejas-rapidas', 'Lentejas rápidas con verduras y huevo', C, 15, [['lentejas', 300], ['zanahoria', 80], ['cebolla', 50], ['triturado', 80], ['huevo', 55], ['aceite', 10]],
    ['Sofríe cebolla y zanahoria picadas.', 'Añade tomate y las lentejas escurridas con un poco de agua.', 'Cocina 8 min y sirve con un huevo cocido.'], ['tupper']),
  r('salmon-patata', 'Salmón al horno con patata y judías', C, 25, [['salmon', 150], ['patata', 250], ['judias', 150], ['aceite', 5]],
    ['Patata en rodajas al microondas 6 min.', 'Hornea salmón y patata a 200 °C 12-15 min.', 'Cuece las judías y aliña.'], ['alta-proteina']),
  r('bowl-atun-arroz', 'Bowl de arroz con atún, aguacate y maíz', CC, 15, [['arroz', 75], ['atun', 112], ['aguacate', 50], ['maiz', 50], ['pepino', 80], ['soja-salsa', 10]],
    ['Cuece el arroz (o usa uno ya cocido).', 'Añade atún, aguacate, maíz y pepino troceados.', 'Aliña con salsa de soja.'], ['alta-proteina', 'rapida', 'tupper']),
  r('garbanzos-espinacas', 'Garbanzos salteados con espinacas y pollo', C, 15, [['garbanzos', 200], ['pollo', 120], ['espinacas', 90], ['cebolla', 40], ['aceite', 10]],
    ['Saltea la cebolla y el pollo en tacos.', 'Añade los garbanzos escurridos y las espinacas.', 'Cocina 4 min con pimentón y sal.'], ['alta-proteina', 'tupper']),
  r('arroz-tres-delicias', 'Arroz tres delicias con pollo', C, 20, [['arroz', 80], ['pollo', 150], ['huevo', 55], ['salteado', 150], ['soja-salsa', 10], ['aceite', 10]],
    ['Cuece el arroz.', 'Saltea el pollo y las verduras.', 'Añade el huevo revuelto, el arroz y la soja. Saltea 2 min.'], ['alta-proteina', 'tupper']),
  r('ternera-patata-ensalada', 'Hamburguesa de ternera con patatas al horno y ensalada', C, 25, [['ternera', 170], ['patata', 250], ['ensalada', 80], ['tomate', 120], ['aceite', 10]],
    ['Patatas en gajos al horno o freidora de aire 20 min.', 'Forma la hamburguesa y hazla a la plancha.', 'Ensalada de lechuga y tomate con el aceite.'], ['alta-proteina']),
  r('cuscus-pollo', 'Cuscús con pollo especiado y verduras', CC, 15, [['cuscus', 80], ['pollo', 160], ['calabacin', 120], ['pimiento', 80], ['aceite', 10]],
    ['Hidrata el cuscús con el mismo volumen de agua caliente 5 min.', 'Saltea pollo y verduras con comino y pimentón.', 'Mezcla todo.'], ['alta-proteina', 'rapida', 'tupper']),
  r('pasta-atun', 'Pasta con atún y tomate', C, 15, [['pasta', 90], ['atun', 112], ['triturado', 150], ['cebolla', 40], ['aceite', 5]],
    ['Cuece la pasta.', 'Sofríe la cebolla, añade tomate y atún 5 min.', 'Mezcla con la pasta.'], ['alta-proteina', 'rapida', 'tupper']),
  r('lomo-boniato', 'Lomo a la plancha con boniato y ensalada', C, 20, [['lomo', 160], ['boniato', 250], ['ensalada', 80], ['aceite', 10]],
    ['Boniato en dados al microondas 8 min (o al horno).', 'Lomo a la plancha.', 'Ensalada aliñada con el aceite.'], ['alta-proteina']),
  r('quinoa-pollo-aguacate', 'Ensalada de quinoa con pollo y aguacate', CC, 20, [['quinoa', 70], ['pollo', 150], ['aguacate', 50], ['tomate', 120], ['pepino', 80], ['aceite', 5]],
    ['Cuece la quinoa 12 min y enfría.', 'Pollo a la plancha en tiras.', 'Mezcla con el resto y aliña.'], ['alta-proteina', 'tupper']),
  r('alubias-atun', 'Ensalada de alubias con atún y huevo', CC, 8, [['alubias', 250], ['atun', 56], ['huevo', 55], ['tomate', 120], ['cebolla', 30], ['aceite', 10]],
    ['Escurre y enjuaga las alubias.', 'Mezcla con atún, tomate, cebolla y huevo cocido.', 'Aliña con aceite y vinagre.'], ['rapida', 'sin-coccion', 'tupper']),
  r('merluza-arroz', 'Merluza al papillote con arroz y verduras', CC, 20, [['merluza', 200], ['arroz', 70], ['calabacin', 100], ['zanahoria', 80], ['aceite', 10]],
    ['Cuece el arroz.', 'Pon merluza y verduras en papel de horno con aceite y sal.', 'Hornea 12 min a 200 °C (o microondas 5 min).'], ['alta-proteina']),
  r('pollo-curry-arroz', 'Pollo al curry ligero con arroz', C, 20, [['pollo', 170], ['arroz', 80], ['griego', 60], ['cebolla', 60], ['aceite', 5]],
    ['Cuece el arroz.', 'Dora cebolla y pollo con curry.', 'Apaga el fuego y añade el yogur.'], ['alta-proteina', 'tupper']),
  r('patata-huevo-judias', 'Judías verdes con patata, huevo y jamón', CC, 15, [['judias', 200], ['patata', 200], ['huevo', 110], ['jamon', 30], ['aceite', 10]],
    ['Cuece judías y patata 12 min (o microondas).', 'Cuece los huevos.', 'Saltea el jamón y mezcla todo con el aceite.'], []),
  r('gambas-pasta', 'Pasta con gambas, ajo y calabacín', CC, 15, [['pasta', 90], ['gambas', 180], ['calabacin', 120], ['aceite', 10]],
    ['Cuece la pasta.', 'Saltea ajo, calabacín y gambas 4 min.', 'Mezcla con la pasta.'], ['alta-proteina', 'rapida']),
  r('pavo-cuscus-verduras', 'Pavo en tiras con cuscús y verduras salteadas', CC, 15, [['pavo', 170], ['cuscus', 70], ['salteado', 150], ['soja-salsa', 10], ['aceite', 10]],
    ['Hidrata el cuscús 5 min.', 'Saltea pavo y verduras con soja.', 'Sirve junto.'], ['alta-proteina', 'rapida', 'tupper']),
  r('chili-ternera', 'Chili de ternera con alubias y arroz', C, 25, [['ternera', 140], ['alubias', 150], ['arroz', 60], ['triturado', 150], ['pimiento', 60], ['aceite', 5]],
    ['Cuece el arroz.', 'Dora la carne con pimiento, comino y pimentón.', 'Añade tomate y alubias 10 min.'], ['alta-proteina', 'tupper']),

  // ---------- Cenas ----------
  r('tortilla-espinacas-ensalada', 'Tortilla de espinacas con ensalada y pan', N, 12, [['huevo', 110], ['claras', 150], ['espinacas', 60], ['ensalada', 60], ['pan', 30], ['aceite', 5]],
    ['Saltea las espinacas.', 'Añade huevos y claras batidos y cuaja.', 'Sirve con ensalada y pan.'], ['alta-proteina', 'rapida']),
  r('salmon-verduras', 'Salmón a la plancha con verduras', N, 15, [['salmon', 150], ['calabacin', 150], ['pimiento', 80], ['patata', 120]],
    ['Patata en dados al microondas 5 min.', 'Haz el salmón a la plancha.', 'Saltea las verduras y la patata.'], ['alta-proteina']),
  r('wrap-pollo', 'Wraps de pollo con lechuga y queso fresco', N, 12, [['wrap', 120], ['pollo', 150], ['ensalada', 40], ['tomate', 60], ['burgos', 40]],
    ['Pollo en tiras a la plancha con especias.', 'Rellena las tortillas con pollo, lechuga, tomate y queso.'], ['alta-proteina', 'rapida']),
  r('merluza-ensalada-patata', 'Merluza con ensalada templada de patata', N, 15, [['merluza', 200], ['patata', 200], ['tomate', 120], ['aceite', 10]],
    ['Patata en rodajas al microondas 6 min.', 'Merluza a la plancha.', 'Mezcla patata y tomate con aceite y sirve con el pescado.'], ['alta-proteina']),
  r('revuelto-champis', 'Revuelto de champiñones con pavo y tostada', N, 10, [['huevo', 110], ['claras', 100], ['champis', 150], ['fiambre-pavo', 45], ['pan', 30]],
    ['Saltea los champiñones.', 'Añade huevos, claras y pavo en tiras y revuelve.', 'Acompaña con pan tostado.'], ['alta-proteina', 'rapida']),
  r('pizza-wrap', 'Pizza rápida en tortilla con pollo', N, 12, [['wrap', 60], ['triturado', 60], ['mozzarella', 60], ['pollo', 100], ['champis', 50]],
    ['Unta la tortilla con tomate.', 'Añade pollo cocinado, champiñones y mozzarella.', 'Horno o sartén tapada 6-8 min.'], ['alta-proteina']),
  r('ensalada-pollo-cesar', 'Ensalada César ligera con pollo', N, 12, [['pollo', 150], ['ensalada', 120], ['pan', 30], ['griego', 40], ['mozzarella', 20]],
    ['Pollo a la plancha en tiras.', 'Pan en dados tostados.', 'Salsa: yogur, limón, sal y pimienta. Mezcla todo.'], ['alta-proteina', 'rapida']),
  r('tofu-salteado', 'Tofu salteado con verduras y arroz', CC, 15, [['tofu', 200], ['salteado', 200], ['arroz', 60], ['soja-salsa', 10], ['aceite', 10]],
    ['Cuece el arroz.', 'Dora el tofu en dados.', 'Añade verduras y soja y saltea 5 min.'], ['tupper']),
  r('crema-calabacin-huevo', 'Crema de calabacín con huevo y jamón', N, 20, [['calabacin', 300], ['patata', 100], ['cebolla', 50], ['huevo', 110], ['jamon', 30], ['aceite', 5]],
    ['Cuece calabacín, patata y cebolla 15 min y tritura.', 'Sirve con huevo cocido y jamón picado.'], []),
  r('sardinas-tostadas', 'Tostadas de sardinas con tomate y ensalada', N, 6, [['pan', 60], ['sardinas', 85], ['tomate', 120], ['ensalada', 60]],
    ['Tuesta el pan y pon tomate rallado.', 'Coloca las sardinas.', 'Acompaña con ensalada.'], ['rapida', 'sin-coccion']),
  r('pollo-boniato-horno', 'Pollo y boniato al horno', N, 25, [['pollo', 170], ['boniato', 200], ['pimiento', 80], ['aceite', 10]],
    ['Corta todo en dados, aliña con aceite, sal y pimentón.', 'Hornea 20 min a 200 °C o freidora de aire.'], ['alta-proteina', 'tupper']),
  r('hamburguesa-pavo', 'Hamburguesa de pavo con ensalada y pan', N, 12, [['pavo', 160], ['pan', 60], ['ensalada', 60], ['tomate', 60], ['burgos', 30]],
    ['Pica el pavo (o compra picado) y forma la hamburguesa.', 'Plancha 4 min por lado.', 'Monta con pan, lechuga, tomate y queso.'], ['alta-proteina', 'rapida']),
  r('gambas-ajillo-patata', 'Gambas al ajillo con patata asada', N, 15, [['gambas', 200], ['patata', 200], ['aceite', 10], ['ensalada', 60]],
    ['Patata al microondas 7 min.', 'Saltea ajo y gambas en el aceite 3 min.', 'Sirve con la patata y ensalada.'], ['alta-proteina']),
  r('atun-ensalada-pasta', 'Ensalada de pasta con atún', CC, 15, [['pasta', 70], ['atun', 112], ['tomate', 120], ['maiz', 40], ['huevo', 55], ['aceite', 5]],
    ['Cuece la pasta y enfría.', 'Mezcla con atún, tomate, maíz y huevo cocido.', 'Aliña.'], ['alta-proteina', 'tupper']),

  // ---------- Meriendas y snacks ----------
  r('batido-proteina-platano', 'Batido de proteína con plátano', MS, 2, [['leche', 250], ['whey', 30], ['platano', 120]],
    ['Bate todo 20 segundos.'], ['alta-proteina', 'rapida', 'sin-coccion', 'post-entreno']),
  r('tortitas-pavo', 'Tortitas de arroz con pavo y queso fresco', MS, 3, [['tortitas', 24], ['fiambre-pavo', 60], ['burgos', 40]],
    ['Monta las tortitas con queso fresco y pavo.'], ['rapida', 'sin-coccion']),
  r('skyr-miel', 'Skyr con miel y almendras', MS, 2, [['skyr', 200], ['miel', 10], ['almendras', 15]],
    ['Mezcla y listo.'], ['alta-proteina', 'rapida', 'sin-coccion']),
  r('platano-cacahuete', 'Plátano con crema de cacahuete', ['merienda', 'snack'], 1, [['platano', 120], ['cacahuete', 15]],
    ['Unta el plátano con la crema de cacahuete.'], ['rapida', 'sin-coccion', 'pre-entreno']),
  r('bocadillo-jamon', 'Bocadillo pequeño de jamón', MS, 3, [['pan', 60], ['jamon', 45], ['tomate', 40]],
    ['Unta el pan con tomate y pon el jamón.'], ['rapida', 'sin-coccion', 'pre-entreno']),
  r('fruta-frutos-secos', 'Fruta y un puñado de frutos secos', MS, 1, [['manzana', 150], ['almendras', 20]],
    ['Una pieza de fruta y un puñado de almendras.'], ['rapida', 'sin-coccion']),
  r('requeson-cacao', 'Requesón con cacao y plátano', MS, 3, [['requeson', 150], ['cacao', 5], ['platano', 80], ['miel', 5]],
    ['Mezcla el requesón con el cacao y la miel.', 'Añade el plátano troceado.'], ['alta-proteina', 'rapida', 'sin-coccion']),
  r('huevos-cocidos-fruta', 'Huevos cocidos con fruta', MS, 10, [['huevo', 110], ['naranja', 130]],
    ['Cuece los huevos 9 min (puedes dejarlos hechos de antemano).', 'Acompaña con la naranja.'], ['sin-coccion']),
  r('tostada-miel-pre', 'Tostada con miel y plátano', ['snack'], 3, [['pan', 60], ['miel', 15], ['platano', 60]],
    ['Tuesta el pan, pon miel y plátano.'], ['rapida', 'pre-entreno']),
  r('batido-avena-post', 'Batido de recuperación con avena', ['snack', 'merienda'], 3, [['leche', 300], ['whey', 30], ['avena', 30], ['frutos-rojos', 80]],
    ['Bate todo 30 segundos.'], ['alta-proteina', 'post-entreno', 'sin-coccion']),
  r('hummus-crudites', 'Hummus con zanahoria y tortitas', MS, 4, [['hummus', 60], ['zanahoria', 120], ['tortitas', 16], ['fiambre-pavo', 45]],
    ['Corta la zanahoria en bastones.', 'Moja en el hummus y acompaña con tortitas y pavo.'], ['rapida', 'sin-coccion']),
  r('yogur-avena-snack', 'Yogur griego con avena y frutos rojos', MS, 2, [['griego', 125], ['avena', 30], ['frutos-rojos', 80]],
    ['Mezcla todo.'], ['rapida', 'sin-coccion']),
  r('chocolate-nueces-skyr', 'Skyr con chocolate negro y nueces', MS, 2, [['skyr', 150], ['chocolate', 10], ['nueces', 10]],
    ['Pica el chocolate y las nueces sobre el skyr.'], ['rapida', 'sin-coccion']),
  r('kiwi-batido', 'Queso batido con kiwi y miel', MS, 2, [['batido', 250], ['kiwi', 150], ['miel', 10]],
    ['Mezcla el queso batido con el kiwi troceado y la miel.'], ['alta-proteina', 'rapida', 'sin-coccion']),
]
