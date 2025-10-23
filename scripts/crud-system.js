/**
 * Sistema CRUD para la Guía del Titán
 * Permite la personalización completa de todas las secciones mientras preserva
 * la funcionalidad core del sistema.
 */
class TitanCRUD {
    constructor() {
        // Configuración de las secciones editables
        this.defaultTemplates = {
            'cronograma-daily': {
                title: 'Mi Rutina Diaria',
                type: 'schedule',
                icon: 'bi-alarm',
                description: 'Define tu rutina diaria hora por hora',
                items: [],
                validations: {
                    minItems: 1,
                    maxItems: 50,
                    requireTime: true
                }
            },
            'pilares-transformacion': {
                title: 'Pilares de la Transformación',
                type: 'checklist',
                icon: 'bi-arrow-up-circle',
                description: 'Define tus áreas clave de transformación personal',
                items: [],
                validations: {
                    minItems: 1,
                    maxItems: 10
                }
            },
            'objetivos-epicos': {
                title: 'Objetivos Épicos',
                type: 'checklist',
                items: []
            },
            'metas': {
                title: 'Metas',
                type: 'checklist',
                items: []
            },
            'tareas': {
                title: 'Tareas',
                type: 'checklist',
                items: []
            },
            'practicas-potenciadoras': {
                title: 'Prácticas Potenciadoras',
                type: 'checklist',
                items: []
            },
            'distribucion-horas': {
                title: 'Distribución de Horas',
                type: 'schedule',
                items: []
            }
        };
        this.initializeSystem();
    }

    initializeSystem() {
        if (!localStorage.getItem('systemInitialized')) {
            this.captureCurrentContent();
            localStorage.setItem('systemInitialized', 'true');
        }
        this.addEditButtons();
        this.loadUserContent();
    }

    captureCurrentContent() {
        Object.keys(this.defaultTemplates).forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                const items = Array.from(section.querySelectorAll('li')).map(li => {
                    const checkbox = li.querySelector('input[type="checkbox"]');
                    const label = li.querySelector('label');
                    const text = label ? label.textContent : li.textContent.trim();
                    let item = {
                        id: checkbox ? checkbox.id : `${sectionId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                        text: text
                    };

                    if (this.defaultTemplates[sectionId].type === 'schedule') {
                        const [time, task] = text.split(': ');
                        item = {
                            ...item,
                            time: time,
                            task: task || time
                        };
                    }

                    return item;
                });

                this.defaultTemplates[sectionId].items = items;
            }
        });

        localStorage.setItem('defaultTemplates', JSON.stringify(this.defaultTemplates));
    }

    loadUserContent() {
        Object.keys(this.defaultTemplates).forEach(sectionId => {
            const savedContent = localStorage.getItem(`userContent-${sectionId}`);
            if (savedContent) {
                this.updateSectionContent(sectionId, JSON.parse(savedContent));
            }
        });
    }

    addEditButtons() {
        document.querySelectorAll('.section-header').forEach(header => {
            const sectionId = header.parentElement.id;
            if (this.defaultTemplates[sectionId] && !header.querySelector('.edit-button')) {
                header.appendChild(this.createEditButton(sectionId));
            }
        });
    }

    createEditButton(sectionId) {
        const button = document.createElement('button');
        button.className = 'edit-button';
        button.innerHTML = '<i class="bi bi-pencil-square"></i>';
        button.title = 'Personalizar';
        button.onclick = (e) => {
            e.stopPropagation();
            this.showEditModal(sectionId);
        };
        return button;
    }

    showEditModal(sectionId) {
        const modal = document.createElement('div');
        modal.className = 'edit-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h2>Editar ${this.defaultTemplates[sectionId].title}</h2>
                <div class="modal-body">
                    <div class="crud-editor">
                        <div id="items-container">
                            ${this.getItemsList(sectionId)}
                        </div>
                        <button onclick="titanCRUD.addNewItem('${sectionId}')" class="btn-add">
                            <i class="bi bi-plus-circle"></i> Agregar Nuevo Item
                        </button>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-reset" onclick="titanCRUD.resetSection('${sectionId}')">
                        Restaurar Plantilla
                    </button>
                    <button class="btn-save" onclick="titanCRUD.saveSection('${sectionId}')">
                        Guardar Cambios
                    </button>
                    <button class="btn-cancel" onclick="this.closest('.edit-modal').remove()">
                        Cancelar
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    getItemsList(sectionId) {
        const items = JSON.parse(localStorage.getItem(`userContent-${sectionId}`)) || 
                     this.defaultTemplates[sectionId].items;
        
        return items.map((item, index) => {
            if (this.defaultTemplates[sectionId].type === 'schedule') {
                return `
                    <div class="item-row" data-id="${item.id}">
                        <input type="time" value="${this.convertTo24Hour(item.time)}" class="time-input">
                        <input type="text" value="${item.task}" class="task-input">
                        <button onclick="titanCRUD.removeItem(this)" class="btn-delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                `;
            } else {
                return `
                    <div class="item-row" data-id="${item.id}">
                        <input type="text" value="${item.text}" class="item-input">
                        <button onclick="titanCRUD.removeItem(this)" class="btn-delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                `;
            }
        }).join('');
    }

    convertTo24Hour(timeStr) {
        if (!timeStr) return '00:00';
        const [time, period] = timeStr.split(' ');
        const [hours, minutes] = time.split(':');
        let hour = parseInt(hours);
        
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        
        return `${hour.toString().padStart(2, '0')}:${minutes}`;
    }

    convertTo12Hour(timeStr) {
        const [hours, minutes] = timeStr.split(':');
        let hour = parseInt(hours);
        const period = hour >= 12 ? 'PM' : 'AM';
        
        if (hour > 12) hour -= 12;
        if (hour === 0) hour = 12;
        
        return `${hour}:${minutes} ${period}`;
    }

    removeItem(button) {
        button.closest('.item-row').remove();
    }

    addNewItem(sectionId) {
        const container = document.getElementById('items-container');
        const newId = `${sectionId}-${Date.now()}`;
        const isSchedule = this.defaultTemplates[sectionId].type === 'schedule';
        
        const newRow = document.createElement('div');
        newRow.className = 'item-row';
        newRow.dataset.id = newId;
        newRow.innerHTML = isSchedule ? `
            <input type="time" value="00:00" class="time-input">
            <input type="text" value="" class="task-input" placeholder="Nueva tarea">
            <button onclick="titanCRUD.removeItem(this)" class="btn-delete">
                <i class="bi bi-trash"></i>
            </button>
        ` : `
            <input type="text" value="" class="item-input" placeholder="Nuevo item">
            <button onclick="titanCRUD.removeItem(this)" class="btn-delete">
                <i class="bi bi-trash"></i>
            </button>
        `;
        
        container.appendChild(newRow);
    }

    saveSection(sectionId) {
        const items = Array.from(document.querySelectorAll('#items-container .item-row')).map(row => {
            const timeInput = row.querySelector('.time-input');
            const taskInput = row.querySelector('.task-input');
            const itemInput = row.querySelector('.item-input');
            
            if (this.defaultTemplates[sectionId].type === 'schedule') {
                return {
                    id: row.dataset.id,
                    time: this.convertTo12Hour(timeInput.value),
                    task: taskInput.value
                };
            } else {
                return {
                    id: row.dataset.id,
                    text: itemInput.value
                };
            }
        });

        localStorage.setItem(`userContent-${sectionId}`, JSON.stringify(items));
        this.updateSectionContent(sectionId, items);
        document.querySelector('.edit-modal').remove();
        if (typeof updateProgress === 'function') {
            updateProgress();
        }
    }

    resetSection(sectionId) {
        if (confirm('¿Seguro que quieres restaurar esta sección a su contenido original?')) {
            localStorage.removeItem(`userContent-${sectionId}`);
            const defaultItems = this.defaultTemplates[sectionId].items;
            this.updateSectionContent(sectionId, defaultItems);
            document.querySelector('.edit-modal').remove();
            if (typeof updateProgress === 'function') {
                updateProgress();
            }
        }
    }

    updateSectionContent(sectionId, items) {
        const section = document.getElementById(sectionId);
        const content = section.querySelector('.section-content');
        const ul = content.querySelector('ul') || document.createElement('ul');
        
        ul.innerHTML = items.map(item => {
            const text = this.defaultTemplates[sectionId].type === 'schedule' 
                ? `${item.time}: ${item.task}`
                : item.text;

            return `
                <li>
                    <input type="checkbox" id="${item.id}">
                    <label for="${item.id}">${text}</label>
                </li>
            `;
        }).join('');

        if (!content.querySelector('ul')) {
            content.appendChild(ul);
        }
    }

    resetAllToDefault() {
        if (confirm('¿Seguro que quieres borrar todo y empezar desde cero?')) {
            // Limpiar todo el contenido personalizado
            Object.keys(this.defaultTemplates).forEach(sectionId => {
                localStorage.removeItem(`userContent-${sectionId}`);
                this.updateSectionContent(sectionId, this.defaultTemplates[sectionId].items);
            });
            
            // Limpiar datos relacionados
            localStorage.removeItem('systemInitialized');
            
            // Recargar la página
            location.reload();
        }
    }
}

// Inicializar el sistema CRUD
window.titanCRUD = new TitanCRUD();
