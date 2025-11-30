/**
 * Sistema de validaciones para la Guía del Titán
 * Asegura la integridad y calidad de los datos ingresados
 */
class TitanValidations {
    static validateScheduleItem(item) {
        if (!item.time) {
            throw new Error('La hora es obligatoria');
        }
        
        if (!item.task || item.task.trim().length === 0) {
            throw new Error('La descripción de la tarea es obligatoria');
        }

        // Validar formato de hora (HH:MM AM/PM)
        const timeRegex = /^(1[0-2]|0?[1-9]):[0-5][0-9] (AM|PM)$/;
        if (!timeRegex.test(item.time)) {
            throw new Error('Formato de hora inválido. Use HH:MM AM/PM');
        }

        return true;
    }

    static validateChecklistItem(item) {
        if (!item.text || item.text.trim().length === 0) {
            throw new Error('El texto del item es obligatorio');
        }

        if (item.text.length > 200) {
            throw new Error('El texto no puede exceder los 200 caracteres');
        }

        return true;
    }

    static validateSection(sectionId, items, template) {
        const { validations } = template;
        
        if (validations) {
            if (validations.minItems && items.length < validations.minItems) {
                throw new Error(`Debe tener al menos ${validations.minItems} items`);
            }

            if (validations.maxItems && items.length > validations.maxItems) {
                throw new Error(`No puede exceder los ${validations.maxItems} items`);
            }

            if (validations.requireTime) {
                items.forEach((item, index) => {
                    try {
                        this.validateScheduleItem(item);
                    } catch (error) {
                        throw new Error(`Item ${index + 1}: ${error.message}`);
                    }
                });
            } else {
                items.forEach((item, index) => {
                    try {
                        this.validateChecklistItem(item);
                    } catch (error) {
                        throw new Error(`Item ${index + 1}: ${error.message}`);
                    }
                });
            }
        }

        return true;
    }

    static sanitizeInput(input) {
        // Eliminar HTML y scripts
        return input.replace(/<[^>]*>/g, '')
                   .replace(/javascript:/gi, '')
                   .replace(/on\w+=/gi, '')
                   .trim();
    }

    static validateTimeOrder(items) {
        // Asegurar que las horas estén en orden cronológico
        for (let i = 1; i < items.length; i++) {
            const prevTime = this.convertTo24Hour(items[i-1].time);
            const currTime = this.convertTo24Hour(items[i].time);
            
            if (prevTime >= currTime) {
                throw new Error(`Las tareas deben estar en orden cronológico. Error en item ${i+1}`);
            }
        }
        return true;
    }

    static convertTo24Hour(timeStr) {
        const [time, period] = timeStr.split(' ');
        const [hours, minutes] = time.split(':');
        let hour = parseInt(hours);
        
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        
        return hour * 60 + parseInt(minutes); // Retorna minutos desde medianoche
    }
}

// Exportar para uso en otros módulos
window.TitanValidations = TitanValidations;
