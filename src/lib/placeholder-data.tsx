export type Product = {
  id: string;
  name: string;
  price: number;
  imageId: string;
  category: string;
  parentCategory: 'Médico' | 'Dental';
  description: string;
};

export const products: Product[] = [
  {
    id: '1',
    name: 'Sillón Dental Eléctrico',
    price: 45000.00,
    imageId: 'product-1',
    category: 'Equipo Dental',
    parentCategory: 'Dental',
    description: 'Sillón dental completamente eléctrico con 3 posiciones programables, tapicería sin costuras y escupidera de cerámica. Incluye lámpara LED y pedal de control.',
  },
  {
    id: '2',
    name: 'Autoclave Esterilizador 18L',
    price: 22500.50,
    imageId: 'product-2',
    category: 'Esterilización',
    parentCategory: 'Médico',
    description: 'Autoclave de clase B con capacidad de 18 litros. Ciclos de esterilización rápidos y eficientes para instrumental médico y dental. Pantalla LCD y sistema de secado al vacío.',
  },
  {
    id: '3',
    name: 'Kit de Instrumentos Dentales (10 pz)',
    price: 3200.00,
    imageId: 'product-3',
    category: 'Instrumental',
    parentCategory: 'Dental',
    description: 'Juego completo de 10 instrumentos de exploración dental de acero inoxidable. Incluye espejo, explorador, pinzas y curetas. Ideal para estudiantes y profesionales.',
  },
  {
    id: '4',
    name: 'Caja de Guantes de Látex (100 pz)',
    price: 150.75,
    imageId: 'product-4',
    category: 'Consumibles',
    parentCategory: 'Médico',
    description: 'Caja con 100 guantes ambidiestros de látex natural. Ligeramente empolvados para facilitar su colocación. Alta sensibilidad táctil y resistencia.',
  },
  {
    id: '5',
    name: 'Caja de Cubrebocas Tricapa (50 pz)',
    price: 99.99,
    imageId: 'product-5',
    category: 'Consumibles',
    parentCategory: 'Médico',
    description: 'Paquete de 50 cubrebocas de 3 capas con ajuste nasal y elásticos suaves. Filtración bacteriana superior al 98%. Hipoalergénicos y cómodos.',
  },
  {
    id: '6',
    name: 'Hilo Dental con Cera (50m)',
    price: 45.00,
    imageId: 'product-6',
    category: 'Cuidado Oral',
    parentCategory: 'Dental',
    description: 'Rollo de 50 metros de hilo dental encerado con sabor a menta. Se desliza fácilmente entre los dientes para remover placa y restos de comida.',
  },
  {
    id: '7',
    name: 'Cepillo de Dientes Profesional',
    price: 35.50,
    imageId: 'product-7',
    category: 'Cuidado Oral',
    parentCategory: 'Dental',
    description: 'Cepillo de dientes con cerdas de dureza media y cabezal ergonómico para una limpieza profunda y suave con las encías. Mango antideslizante.',
  },
  {
    id: '8',
    name: 'Enjuague Bucal Antiséptico (500ml)',
    price: 89.00,
    imageId: 'product-8',
    category: 'Cuidado Oral',
    parentCategory: 'Dental',
    description: 'Enjuague bucal de 500ml sin alcohol con acción antiséptica. Ayuda a combatir la placa bacteriana y el mal aliento, dejando una sensación de frescura duradera.',
  },
  {
    id: '9',
    name: 'Lámpara de Fotocurado LED',
    price: 1800.00,
    imageId: 'product-9',
    category: 'Equipo Dental',
    parentCategory: 'Dental',
    description: 'Lámpara de fotopolimerización LED inalámbrica de alta potencia. Tres modos de trabajo y batería de larga duración. Ideal para todo tipo de resinas.',
  },
  {
    id: '10',
    name: 'Monitor de Signos Vitales',
    price: 15000.00,
    imageId: 'product-10',
    category: 'Equipo Médico',
    parentCategory: 'Médico',
    description: 'Monitor de paciente multiparamétrico con pantalla a color de 12 pulgadas. Mide ECG, SpO2, NIBP, respiración y temperatura. Compacto y fácil de usar.',
  },
  {
    id: '11',
    name: 'Bata Quirúrgica Desechable',
    price: 75.00,
    imageId: 'product-11',
    category: 'Consumibles',
    parentCategory: 'Médico',
    description: 'Bata quirúrgica estéril y desechable, fabricada con material SMS resistente a fluidos. Puños elásticos y cintas de ajuste para máxima protección.',
  },
  {
    id: '12',
    name: 'Gel Antibacterial (1L)',
    price: 120.00,
    imageId: 'product-12',
    category: 'Consumibles',
    parentCategory: 'Médico',
    description: 'Botella de 1 litro de gel antibacterial con 70% de alcohol y agentes humectantes. Elimina el 99.9% de los gérmenes sin necesidad de enjuague.',
  },
];
