/**
 * Alimentos básicos de supermercado español. Valores por 100 g (aprox., en crudo salvo que se indique).
 * `claves`: palabras para filtrar por "no me gusta" y alergias.
 */
export type Categoria = 'proteina' | 'carbohidrato' | 'grasa' | 'lacteo' | 'verdura' | 'fruta' | 'otro'

export interface Alimento {
  id: string
  nombre: string
  kcal: number
  p: number
  c: number
  g: number
  cat: Categoria
  claves: string[]
  /** Medida casera: gramos por unidad y nombre (singular, plural) */
  unidad?: { g: number; s: string; pl: string; entera?: boolean }
  seccion: 'Carne y pescado' | 'Lácteos y huevos' | 'Fruta y verdura' | 'Despensa' | 'Panadería' | 'Congelados'
}

const a = (id: string, nombre: string, kcal: number, p: number, c: number, g: number, cat: Categoria, seccion: Alimento['seccion'], claves: string[] = [], unidad?: Alimento['unidad']): Alimento =>
  ({ id, nombre, kcal, p, c, g, cat, seccion, claves, unidad })

export const ALIMENTOS: Alimento[] = [
  // Proteínas
  a('pollo', 'pechuga de pollo', 110, 23, 0, 1.5, 'proteina', 'Carne y pescado', ['pollo', 'carne']),
  a('pavo', 'pechuga de pavo', 105, 24, 0, 1, 'proteina', 'Carne y pescado', ['pavo', 'carne']),
  a('ternera', 'carne picada de ternera (5 % grasa)', 125, 21, 0, 5, 'proteina', 'Carne y pescado', ['ternera', 'carne']),
  a('lomo', 'lomo de cerdo', 145, 22, 0, 6, 'proteina', 'Carne y pescado', ['cerdo', 'carne']),
  a('salmon', 'salmón', 200, 20, 0, 13, 'proteina', 'Carne y pescado', ['salmon', 'pescado']),
  a('merluza', 'merluza', 80, 17, 0, 1.5, 'proteina', 'Congelados', ['merluza', 'pescado', 'pescado blanco']),
  a('atun', 'atún al natural (escurrido)', 110, 25, 0, 1, 'proteina', 'Despensa', ['atun', 'pescado'], { g: 56, s: 'lata de atún', pl: 'latas de atún' }),
  a('sardinas', 'sardinas en lata (escurridas)', 210, 24, 0, 12, 'proteina', 'Despensa', ['sardina', 'pescado'], { g: 85, s: 'lata de sardinas', pl: 'latas de sardinas' }),
  a('gambas', 'gambas peladas', 80, 18, 0, 1, 'proteina', 'Congelados', ['gamba', 'marisco']),
  a('huevo', 'huevo', 145, 12.5, 0.7, 10, 'proteina', 'Lácteos y huevos', ['huevo'], { g: 55, s: 'huevo', pl: 'huevos', entera: true }),
  a('claras', 'claras de huevo', 50, 11, 0.7, 0.2, 'proteina', 'Lácteos y huevos', ['huevo', 'clara']),
  a('fiambre-pavo', 'fiambre de pavo', 100, 19, 1.5, 2, 'proteina', 'Carne y pescado', ['pavo', 'fiambre'], { g: 15, s: 'loncha de pavo', pl: 'lonchas de pavo' }),
  a('jamon', 'jamón serrano', 200, 31, 0, 8, 'proteina', 'Carne y pescado', ['jamon', 'cerdo'], { g: 15, s: 'loncha de jamón', pl: 'lonchas de jamón' }),
  a('tofu', 'tofu firme', 120, 13, 1.5, 7, 'proteina', 'Despensa', ['tofu', 'soja']),
  a('whey', 'proteína en polvo (whey)', 380, 78, 6, 6, 'proteina', 'Despensa', ['proteina en polvo', 'whey', 'lactosa'], { g: 30, s: 'cacito de proteína', pl: 'cacitos de proteína' }),
  // Lácteos
  a('skyr', 'skyr natural', 63, 11, 4, 0.2, 'lacteo', 'Lácteos y huevos', ['skyr', 'yogur', 'lactosa', 'lacteo'], { g: 150, s: 'skyr', pl: 'skyr' }),
  a('griego', 'yogur griego natural', 120, 6, 4, 10, 'lacteo', 'Lácteos y huevos', ['yogur', 'lactosa', 'lacteo'], { g: 125, s: 'yogur griego', pl: 'yogures griegos' }),
  a('batido', 'queso fresco batido 0 %', 46, 8, 3.5, 0.2, 'lacteo', 'Lácteos y huevos', ['queso batido', 'queso', 'lactosa', 'lacteo']),
  a('requeson', 'requesón', 100, 11, 3.5, 4.5, 'lacteo', 'Lácteos y huevos', ['requeson', 'queso', 'lactosa', 'lacteo']),
  a('burgos', 'queso fresco de Burgos light', 110, 13, 3, 5, 'lacteo', 'Lácteos y huevos', ['queso', 'lactosa', 'lacteo']),
  a('mozzarella', 'mozzarella light', 160, 20, 1, 8, 'lacteo', 'Lácteos y huevos', ['mozzarella', 'queso', 'lactosa', 'lacteo']),
  a('leche', 'leche semidesnatada', 46, 3.2, 4.7, 1.6, 'lacteo', 'Lácteos y huevos', ['leche', 'lactosa', 'lacteo'], { g: 250, s: 'vaso de leche', pl: 'vasos de leche' }),
  // Carbohidratos
  a('avena', 'copos de avena', 375, 13, 60, 7, 'carbohidrato', 'Despensa', ['avena', 'gluten']),
  a('arroz', 'arroz (en crudo)', 350, 7, 78, 0.6, 'carbohidrato', 'Despensa', ['arroz']),
  a('pasta', 'pasta (en crudo)', 355, 12.5, 72, 1.5, 'carbohidrato', 'Despensa', ['pasta', 'gluten', 'trigo']),
  a('cuscus', 'cuscús (en crudo)', 360, 12.5, 73, 1, 'carbohidrato', 'Despensa', ['cuscus', 'gluten', 'trigo']),
  a('quinoa', 'quinoa (en crudo)', 365, 14, 64, 6, 'carbohidrato', 'Despensa', ['quinoa']),
  a('patata', 'patata', 80, 2, 17, 0.1, 'carbohidrato', 'Fruta y verdura', ['patata']),
  a('boniato', 'boniato', 86, 1.6, 20, 0.1, 'carbohidrato', 'Fruta y verdura', ['boniato']),
  a('pan', 'pan integral', 245, 9, 42, 3.5, 'carbohidrato', 'Panadería', ['pan', 'gluten', 'trigo'], { g: 30, s: 'rebanada de pan', pl: 'rebanadas de pan' }),
  a('wrap', 'tortilla de trigo (wrap)', 300, 8, 50, 7, 'carbohidrato', 'Panadería', ['wrap', 'gluten', 'trigo'], { g: 60, s: 'tortilla de trigo', pl: 'tortillas de trigo' }),
  a('tortitas', 'tortitas de arroz', 380, 8, 80, 3, 'carbohidrato', 'Despensa', ['tortitas de arroz', 'arroz'], { g: 8, s: 'tortita de arroz', pl: 'tortitas de arroz' }),
  a('garbanzos', 'garbanzos cocidos (bote)', 125, 7, 15, 2.5, 'carbohidrato', 'Despensa', ['garbanzo', 'legumbre']),
  a('lentejas', 'lentejas cocidas (bote)', 100, 8, 13, 0.5, 'carbohidrato', 'Despensa', ['lenteja', 'legumbre']),
  a('alubias', 'alubias cocidas (bote)', 95, 7, 13, 0.5, 'carbohidrato', 'Despensa', ['alubia', 'legumbre']),
  a('maiz', 'maíz dulce (lata)', 85, 3, 15, 1.2, 'carbohidrato', 'Despensa', ['maiz']),
  // Fruta
  a('platano', 'plátano', 90, 1.1, 21, 0.3, 'fruta', 'Fruta y verdura', ['platano', 'fruta'], { g: 120, s: 'plátano', pl: 'plátanos' }),
  a('manzana', 'manzana', 52, 0.3, 12, 0.2, 'fruta', 'Fruta y verdura', ['manzana', 'fruta'], { g: 150, s: 'manzana', pl: 'manzanas' }),
  a('naranja', 'naranja', 45, 0.9, 10, 0.1, 'fruta', 'Fruta y verdura', ['naranja', 'fruta'], { g: 130, s: 'naranja', pl: 'naranjas' }),
  a('frutos-rojos', 'frutos rojos', 45, 1, 9, 0.3, 'fruta', 'Congelados', ['frutos rojos', 'fresa', 'fruta']),
  a('kiwi', 'kiwi', 60, 1.1, 13, 0.5, 'fruta', 'Fruta y verdura', ['kiwi', 'fruta'], { g: 75, s: 'kiwi', pl: 'kiwis' }),
  // Grasas
  a('aceite', 'aceite de oliva', 900, 0, 0, 100, 'grasa', 'Despensa', ['aceite'], { g: 10, s: 'cucharada de aceite', pl: 'cucharadas de aceite' }),
  a('aguacate', 'aguacate', 160, 2, 2, 15, 'grasa', 'Fruta y verdura', ['aguacate'], { g: 140, s: 'aguacate', pl: 'aguacates' }),
  a('nueces', 'nueces', 650, 15, 7, 65, 'grasa', 'Despensa', ['nuez', 'nueces', 'frutos secos']),
  a('almendras', 'almendras', 600, 21, 7, 52, 'grasa', 'Despensa', ['almendra', 'frutos secos']),
  a('cacahuete', 'crema de cacahuete', 600, 25, 15, 50, 'grasa', 'Despensa', ['cacahuete', 'mani'], { g: 15, s: 'cucharada de crema de cacahuete', pl: 'cucharadas de crema de cacahuete' }),
  a('chocolate', 'chocolate negro 85 %', 600, 10, 20, 50, 'grasa', 'Despensa', ['chocolate'], { g: 10, s: 'onza de chocolate', pl: 'onzas de chocolate' }),
  // Verduras (no se escalan)
  a('brocoli', 'brócoli', 34, 2.8, 4, 0.4, 'verdura', 'Fruta y verdura', ['brocoli']),
  a('espinacas', 'espinacas', 23, 2.9, 1.5, 0.4, 'verdura', 'Fruta y verdura', ['espinaca'], { g: 30, s: 'puñado de espinacas', pl: 'puñados de espinacas' }),
  a('tomate', 'tomate', 20, 0.9, 3.5, 0.2, 'verdura', 'Fruta y verdura', ['tomate'], { g: 120, s: 'tomate', pl: 'tomates' }),
  a('pimiento', 'pimiento', 25, 1, 4.5, 0.3, 'verdura', 'Fruta y verdura', ['pimiento']),
  a('cebolla', 'cebolla', 40, 1.1, 8, 0.1, 'verdura', 'Fruta y verdura', ['cebolla']),
  a('calabacin', 'calabacín', 17, 1.2, 2.6, 0.3, 'verdura', 'Fruta y verdura', ['calabacin']),
  a('champis', 'champiñones', 22, 3, 1, 0.3, 'verdura', 'Fruta y verdura', ['champinon', 'seta']),
  a('ensalada', 'mezcla de lechugas', 15, 1.4, 1.5, 0.2, 'verdura', 'Fruta y verdura', ['lechuga'], { g: 40, s: 'puñado de lechuga', pl: 'puñados de lechuga' }),
  a('zanahoria', 'zanahoria', 40, 0.9, 8, 0.2, 'verdura', 'Fruta y verdura', ['zanahoria'], { g: 80, s: 'zanahoria', pl: 'zanahorias' }),
  a('pepino', 'pepino', 12, 0.6, 2, 0.1, 'verdura', 'Fruta y verdura', ['pepino']),
  a('salteado', 'verduras para saltear', 40, 2, 6, 0.5, 'verdura', 'Congelados', ['verdura']),
  a('judias', 'judías verdes', 30, 1.8, 4.5, 0.2, 'verdura', 'Congelados', ['judia verde']),
  a('triturado', 'tomate triturado', 30, 1.3, 5, 0.2, 'verdura', 'Despensa', ['tomate']),
  // Otros
  a('miel', 'miel', 300, 0.3, 82, 0, 'otro', 'Despensa', ['miel'], { g: 10, s: 'cucharadita de miel', pl: 'cucharaditas de miel' }),
  a('cacao', 'cacao puro en polvo', 360, 20, 15, 12, 'otro', 'Despensa', ['cacao', 'chocolate'], { g: 5, s: 'cucharadita de cacao', pl: 'cucharaditas de cacao' }),
  a('soja-salsa', 'salsa de soja', 60, 6, 6, 0, 'otro', 'Despensa', ['soja', 'gluten'], { g: 10, s: 'cucharada de salsa de soja', pl: 'cucharadas de salsa de soja' }),
  a('hummus', 'hummus', 250, 7, 14, 18, 'grasa', 'Lácteos y huevos', ['hummus', 'garbanzo', 'legumbre']),
]

export const ALIMENTO = new Map(ALIMENTOS.map((x) => [x.id, x]))

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

function singular(s: string) {
  return s.replace(/(ces)$/, 'z').replace(/(ones|ores|anes)$/, (m) => m.slice(0, -2)).replace(/s$/, '')
}

/** ¿Este alimento choca con alguno de los términos (no me gusta / alergias)? */
export function alimentoExcluido(al: Alimento, terminos: string[]): boolean {
  const textos = [al.nombre, ...al.claves].map(normalizar)
  return terminos.some((t) => {
    const n = singular(normalizar(t))
    if (!n) return false
    return textos.some((x) => x.includes(n) || singular(x).includes(n) || (x.length >= 4 && n.includes(singular(x))))
  })
}
