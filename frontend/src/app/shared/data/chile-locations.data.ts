export interface Comuna {
    nombre: string;
}

export interface Ciudad {
    nombre: string;
    comunas: Comuna[];
}

export interface Region {
    nombre: string;
    ciudades: Ciudad[];
}

export const REGIONES_CHILE: Region[] = [
    {
        nombre: 'Región Metropolitana',
        ciudades: [
            {
                nombre: 'Santiago',
                comunas: [
                    { nombre: 'Santiago Centro' },
                    { nombre: 'Providencia' },
                    { nombre: 'Las Condes' },
                    { nombre: 'Vitacura' },
                    { nombre: 'Lo Barnechea' },
                    { nombre: 'Ñuñoa' },
                    { nombre: 'La Reina' },
                    { nombre: 'Macul' },
                    { nombre: 'Peñalolén' },
                    { nombre: 'La Florida' },
                    { nombre: 'San Joaquín' },
                    { nombre: 'La Granja' },
                    { nombre: 'La Pintana' },
                    { nombre: 'San Ramón' },
                    { nombre: 'San Miguel' },
                    { nombre: 'La Cisterna' },
                    { nombre: 'El Bosque' },
                    { nombre: 'Pedro Aguirre Cerda' },
                    { nombre: 'Lo Espejo' },
                    { nombre: 'Estación Central' },
                    { nombre: 'Cerrillos' },
                    { nombre: 'Maipú' },
                    { nombre: 'Quinta Normal' },
                    { nombre: 'Lo Prado' },
                    { nombre: 'Pudahuel' },
                    { nombre: 'Cerro Navia' },
                    { nombre: 'Renca' },
                    { nombre: 'Quilicura' },
                    { nombre: 'Huechuraba' },
                    { nombre: 'Conchalí' },
                    { nombre: 'Recoleta' },
                    { nombre: 'Independencia' }
                ]
            },
            {
                nombre: 'Puente Alto',
                comunas: [
                    { nombre: 'Puente Alto' },
                    { nombre: 'Pirque' },
                    { nombre: 'San José de Maipo' }
                ]
            },
            {
                nombre: 'San Bernardo',
                comunas: [
                    { nombre: 'San Bernardo' },
                    { nombre: 'Buin' },
                    { nombre: 'Paine' },
                    { nombre: 'Calera de Tango' }
                ]
            },
            {
                nombre: 'Melipilla',
                comunas: [
                    { nombre: 'Melipilla' },
                    { nombre: 'Alhué' },
                    { nombre: 'Curacaví' },
                    { nombre: 'María Pinto' },
                    { nombre: 'San Pedro' }
                ]
            }
        ]
    },
    {
        nombre: 'Región de Valparaíso',
        ciudades: [
            {
                nombre: 'Valparaíso',
                comunas: [
                    { nombre: 'Valparaíso' },
                    { nombre: 'Viña del Mar' },
                    { nombre: 'Concón' },
                    { nombre: 'Quintero' },
                    { nombre: 'Puchuncaví' },
                    { nombre: 'Casablanca' }
                ]
            },
            {
                nombre: 'San Antonio',
                comunas: [
                    { nombre: 'San Antonio' },
                    { nombre: 'Cartagena' },
                    { nombre: 'El Tabo' },
                    { nombre: 'El Quisco' },
                    { nombre: 'Algarrobo' },
                    { nombre: 'Santo Domingo' }
                ]
            },
            {
                nombre: 'Quillota',
                comunas: [
                    { nombre: 'Quillota' },
                    { nombre: 'La Calera' },
                    { nombre: 'Hijuelas' },
                    { nombre: 'La Cruz' },
                    { nombre: 'Nogales' }
                ]
            }
        ]
    },
    {
        nombre: 'Región del Biobío',
        ciudades: [
            {
                nombre: 'Concepción',
                comunas: [
                    { nombre: 'Concepción' },
                    { nombre: 'Talcahuano' },
                    { nombre: 'Hualpén' },
                    { nombre: 'Chiguayante' },
                    { nombre: 'San Pedro de la Paz' },
                    { nombre: 'Penco' },
                    { nombre: 'Tomé' },
                    { nombre: 'Coronel' },
                    { nombre: 'Lota' }
                ]
            },
            {
                nombre: 'Los Ángeles',
                comunas: [
                    { nombre: 'Los Ángeles' },
                    { nombre: 'Cabrero' },
                    { nombre: 'Tucapel' },
                    { nombre: 'Antuco' },
                    { nombre: 'Quilleco' },
                    { nombre: 'Santa Bárbara' },
                    { nombre: 'Quilaco' },
                    { nombre: 'Mulchén' },
                    { nombre: 'Negrete' },
                    { nombre: 'Nacimiento' }
                ]
            }
        ]
    },
    {
        nombre: 'Región de La Araucanía',
        ciudades: [
            {
                nombre: 'Temuco',
                comunas: [
                    { nombre: 'Temuco' },
                    { nombre: 'Padre Las Casas' },
                    { nombre: 'Vilcún' },
                    { nombre: 'Melipeuco' },
                    { nombre: 'Cunco' },
                    { nombre: 'Freire' },
                    { nombre: 'Pitrufquén' },
                    { nombre: 'Gorbea' },
                    { nombre: 'Loncoche' },
                    { nombre: 'Villarrica' },
                    { nombre: 'Pucón' }
                ]
            }
        ]
    },
    {
        nombre: 'Región de Los Lagos',
        ciudades: [
            {
                nombre: 'Puerto Montt',
                comunas: [
                    { nombre: 'Puerto Montt' },
                    { nombre: 'Puerto Varas' },
                    { nombre: 'Cochamó' },
                    { nombre: 'Calbuco' },
                    { nombre: 'Maullín' },
                    { nombre: 'Los Muermos' },
                    { nombre: 'Fresia' },
                    { nombre: 'Llanquihue' },
                    { nombre: 'Frutillar' }
                ]
            },
            {
                nombre: 'Osorno',
                comunas: [
                    { nombre: 'Osorno' },
                    { nombre: 'San Pablo' },
                    { nombre: 'San Juan de la Costa' },
                    { nombre: 'Río Negro' },
                    { nombre: 'Purranque' },
                    { nombre: 'Puerto Octay' }
                ]
            }
        ]
    },
    {
        nombre: 'Región de Antofagasta',
        ciudades: [
            {
                nombre: 'Antofagasta',
                comunas: [
                    { nombre: 'Antofagasta' },
                    { nombre: 'Mejillones' },
                    { nombre: 'Sierra Gorda' },
                    { nombre: 'Taltal' }
                ]
            },
            {
                nombre: 'Calama',
                comunas: [
                    { nombre: 'Calama' },
                    { nombre: 'Ollagüe' },
                    { nombre: 'San Pedro de Atacama' }
                ]
            }
        ]
    },
    {
        nombre: 'Región de Coquimbo',
        ciudades: [
            {
                nombre: 'La Serena',
                comunas: [
                    { nombre: 'La Serena' },
                    { nombre: 'Coquimbo' },
                    { nombre: 'Andacollo' },
                    { nombre: 'La Higuera' },
                    { nombre: 'Paiguano' },
                    { nombre: 'Vicuña' }
                ]
            },
            {
                nombre: 'Ovalle',
                comunas: [
                    { nombre: 'Ovalle' },
                    { nombre: 'Combarbalá' },
                    { nombre: 'Monte Patria' },
                    { nombre: 'Punitaqui' },
                    { nombre: 'Río Hurtado' }
                ]
            }
        ]
    },
    {
        nombre: 'Región del Maule',
        ciudades: [
            {
                nombre: 'Talca',
                comunas: [
                    { nombre: 'Talca' },
                    { nombre: 'Maule' },
                    { nombre: 'Pelarco' },
                    { nombre: 'Río Claro' },
                    { nombre: 'San Clemente' },
                    { nombre: 'San Rafael' }
                ]
            },
            {
                nombre: 'Curicó',
                comunas: [
                    { nombre: 'Curicó' },
                    { nombre: 'Hualañé' },
                    { nombre: 'Licantén' },
                    { nombre: 'Molina' },
                    { nombre: 'Rauco' },
                    { nombre: 'Romeral' },
                    { nombre: 'Sagrada Familia' },
                    { nombre: 'Teno' },
                    { nombre: 'Vichuquén' }
                ]
            }
        ]
    }
];
