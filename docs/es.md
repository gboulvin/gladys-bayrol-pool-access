# Bayrol Pool Access

Controla tu regulador de piscina Bayrol desde Gladys: pH, redox y temperatura del agua, leídos de la nube Bayrol Pool Access.

## Instalación

En Gladys, abre **Integraciones** y la tienda de integraciones externas. Busca **Bayrol Pool Access** y haz clic en **Instalar**. Espera a que arranque el contenedor.

## Configuración

Abre la pestaña **Configuración** e introduce el correo y la contraseña de tu cuenta Bayrol Pool Access y el identificador del regulador (`cid`, visible en la dirección de la página de datos del portal). Opcionalmente ajusta los umbrales de alerta (por defecto pH 7,0–7,6, redox 650–800 mV) y el intervalo de actualización (5 minutos). **Probar la conexión con Bayrol** comprueba los ajustes.

Bayrol no ofrece una API oficial: la integración lee la vista web del portal con tu cuenta, a través de la nube. La contraseña se queda en Gladys y nunca se registra.

## Uso

Añade el dispositivo **Bayrol pool controller** desde la pestaña Descubrimiento: expone pH, redox y temperatura del agua, con historial.

## Escenas y paneles

- **Disparador** _Parámetro de piscina fuera de rango_: se activa una vez cuando el pH o el redox salen de su rango (variables: parameter, direction, value, min, max).
- **Disparador** _Regulador inaccesible_: una vez por incidencia de la nube de Bayrol.
- **Acción** _Actualizar mediciones de la piscina_: lee la nube ahora y devuelve pH, redox y temperatura.
- **Widget** _Estado de la piscina_: valores en directo, calidad del agua y botón de actualización.

## Ayuda

¿Dudas o problemas? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-bayrol-pool-access/issues).
