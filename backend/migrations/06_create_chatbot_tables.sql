-- Tabla para la Base de Conocimiento (Lo que el bot sabe)
CREATE TABLE IF NOT EXISTS chatbot_knowledge (
    id INT AUTO_INCREMENT PRIMARY KEY,
    keywords TEXT NOT NULL COMMENT 'Palabras clave separadas por comas, ej: precio,valor,costo',
    answer TEXT NOT NULL COMMENT 'La respuesta que dará el bot',
    context VARCHAR(100) DEFAULT NULL COMMENT 'Contexto o ruta específica (opcional), ej: /comercial/cotizador',
    action_label VARCHAR(50) DEFAULT NULL COMMENT 'Texto del botón de acción (opcional)',
    action_route VARCHAR(200) DEFAULT NULL COMMENT 'Ruta a la que lleva el botón (opcional)',
    usage_count INT DEFAULT 0 COMMENT 'Contador de veces que se ha usado esta respuesta',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla para Preguntas Fallidas (Lo que el bot debe aprender)
CREATE TABLE IF NOT EXISTS chatbot_missed_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question TEXT NOT NULL COMMENT 'La pregunta exacta que hizo el usuario',
    context VARCHAR(100) DEFAULT NULL,
    frequency INT DEFAULT 1 COMMENT 'Cuántas veces han preguntado esto',
    status ENUM('pending', 'resolved', 'ignored') DEFAULT 'pending',
    last_asked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar Datos Semilla (Conocimiento Inicial Básico)
INSERT INTO chatbot_knowledge (keywords, answer, context, action_label, action_route) VALUES 
('hola,buenos,buenas,hey,alo', '¡Hola! 👋 Soy tu copiloto comercial inteligente. ¿En qué te ayudo hoy?', NULL, NULL, NULL),
('pipeline,embudo,etapas', 'El Pipeline organiza tus oportunidades visualmente. Arrastra tarjetas para avanzar.', '/comercial/pipeline', NULL, NULL),
('pipeline,embudo', 'El Pipeline te muestra el estado de tus negocios. ¿Quieres ir para allá?', NULL, 'Ir al Pipeline', '/comercial/pipeline'),
('crear,nueva,cotización,cotizar', 'Para crear una nueva venta, utiliza el Cotizador CPQ. Te guía paso a paso.', NULL, 'Ir al Cotizador', '/comercial/cotizador'),
('stock,inventario,disponible', 'El sistema gestiona el stock en tiempo real. Si cotizas algo sin stock, te avisaré.', NULL, 'Ver Inventario', '/comercial/inventario'),
('precio,valor,uf,costo', 'Los precios base están en UF. Recuerda que el margen mínimo es del 15%.', NULL, NULL, NULL),
('ayuda,soporte,error,falla', 'Si es un error crítico, contacta a Soporte TI. Si es duda de uso, intenta ser más específico.', NULL, NULL, NULL);
