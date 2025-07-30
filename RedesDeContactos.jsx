import { useState } from 'react';
import { Users, User, UsersRound, Home, Briefcase, GraduationCap, Dumbbell, Heart, Globe, Car, MapPin, Coffee, Building, Trophy } from 'lucide-react';

// Datos de los grupos y contactos
const contactGroups = [
  {
    id: 'familia-cercana',
    name: 'Familia cercana',
    icon: <Home className="text-red-500" />,
    contacts: ['Mamá', 'Papá', 'Maxii', 'Yuan']
  },
  {
    id: 'familia-extendida',
    name: 'Familia extendida',
    icon: <Users className="text-red-300" />,
    contacts: ['Deybit', 'Nachoski', 'Hermano Mamá', 'Tía Jenny', 'Tia Madrina', 'Martín', 'Patrick', 'Primo Israel', 'Sonia', 'Tia Fide', 'Tio Rodrigo']
  },
  {
    id: 'hermandad',
    name: 'Hermandad',
    icon: <Heart className="text-purple-500" />,
    contacts: ['Bastian', 'Bro Jarvys', 'Cristobaal']
  },
  {
    id: 'universidad',
    name: 'Compañeros de universidad',
    icon: <GraduationCap className="text-blue-500" />,
    contacts: ['Aaron Inacap', 'Alex Inacap', 'Alexa Mecánica', 'Alvaro Inacap', 'Angelo Inacap', 'Anthony', 'Bastian Inacap', 'Bastian Univer', 'Benjaminnn Inacap', 'Branco Inacap', 'Daniel Salazar', 'Diego Calculo', 'Dusan Inacap', 'Elyan', 'Esteban Hacin', 'Feer', 'Ignacio Pizarro', 'Joaquín', 'Leandro', 'Lucas Inacap', 'Lusho', 'Marcos', 'Matias', 'Patricio', 'Rene', 'Ricardo Nuñez', 'Samuel', 'Seba Jiménez', 'Tomas', 'Victor', 'Vicente']
  },
  {
    id: 'excolegas',
    name: 'Ex-colegas',
    icon: <UsersRound className="text-gray-500" />,
    contacts: ['Alvaro Liceo', 'Angelo La Ligua', 'Bastian Lopez', 'Belanocs', 'Benja Manantial', 'Cristian Andrés', 'Cristofer Manantial', 'Duban', 'Estor', 'Fabian Ramirez', 'Faby Esteban', 'Felipe Majmud', 'Jabier', 'Jose la Ligua', 'Jose Pablo', 'Kendrick Oscar', 'Ligua', 'Lucas', 'Lucas Manantial', 'Luis', 'Lucho', 'Martinchicho', 'Matias Trash', 'Ortiz', 'Pichon', 'Seba King', 'Seba SMA', 'Walter Sanchez']
  },
  {
    id: 'deporte',
    name: 'Contactos deportivos',
    icon: <Dumbbell className="text-green-500" />,
    contacts: ['Alexis Boxeo', 'Bastian Entrenamiento', 'Eleazar U', 'Ignacio Araos', 'Roma', 'Valdo']
  },
  {
    id: 'informatica',
    name: 'Contactos profesionales de Informática',
    icon: <Briefcase className="text-blue-700" />,
    contacts: ['Andrés Técnico', 'Cristian Hacking', 'Ernan Informática']
  },
  {
    id: 'servicios',
    name: 'Proveedores de servicios importantes',
    icon: <Building className="text-yellow-600" />,
    contacts: ['Barbero Luciano', 'Bidón de Agua', 'Comba Tránsito Combarbala', 'Grieto', 'Impresiones', 'Impresos', 'Luis Vegas', 'Matatann', 'Nokia hmd remoto AM', 'Pastelería Maribel', 'Puente Sur Gtr', 'Serena Sport Mensualidad', 'Tomy Lider']
  },
  {
    id: 'clientes',
    name: 'Clientes o clientes potenciales',
    icon: <Trophy className="text-yellow-400" />,
    contacts: []
  },
  {
    id: 'vecinos',
    name: 'Vecinos útiles',
    icon: <MapPin className="text-green-300" />,
    contacts: ['Eduardo Vecino', 'Alejandro Vecino', 'Esteban Contreras', 'Javier', 'Kevin', 'Marcela Casa 25', 'Mauro', 'Pablo Condominio', 'Vecina Agua', 'Vecina Teresita']
  },
  {
    id: 'networking',
    name: 'Contactos de networking y eventos',
    icon: <Coffee className="text-amber-700" />,
    contacts: ['Diego Productor Musical', 'Segovia', 'Hugo', 'Ignacio Productor', 'Ingrid Hites', 'Jefe Roberto', 'Jefe Ronald', 'Katherine Jumbo', 'Miguel Telecomunicaciones', 'Miguel', 'Penka', 'Rodrigo Desbloqueos']
  },
  {
    id: 'hobbies',
    name: 'Compañeros de grupos o clubes (hobbies)',
    icon: <Users className="text-pink-400" />,
    contacts: []
  },
  {
    id: 'internacional',
    name: 'Contactos internacionales',
    icon: <Globe className="text-blue-400" />,
    contacts: ['Eduardo Venek']
  },
  {
    id: 'amistades',
    name: 'Amistades',
    icon: <Heart className="text-red-400" />,
    contacts: ['Amiga Andrea', 'Amiga Fran', 'Fraaaaaan', 'Franchesca', 'Javi', 'Milla', 'Natalia', 'Nataly Amiga', 'Paolo', 'Paz Nicol', 'Vale Mejor Amiga']
  },
  {
    id: 'comunidad',
    name: 'Comunidad Nueva',
    icon: <Users className="text-indigo-500" />,
    contacts: ['Daniel Rojs Libros', 'Sergio']
  },
  {
    id: 'transporte',
    name: 'Transporte',
    icon: <Car className="text-gray-700" />,
    contacts: ['Antonio Uber', 'Cristian Uber', 'Ignacio']
  },
  {
    id: 'otros',
    name: 'Otros',
    icon: <User className="text-gray-400" />,
    contacts: ['Luisa y Eliecer', 'Mabel', 'Matias Alejandro', 'Matias Construccion', 'Portero', 'Tia Carolina', 'Tio Ruben']
  }
];

// Calcula el total de contactos
const getTotalContacts = () => {
  return contactGroups.reduce((total, group) => total + group.contacts.length, 0);
};

export default function ContactsNetwork() {
  const [activeGroup, setActiveGroup] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState('bubble'); // 'bubble' o 'list'
  
  // Filtrar grupos basados en el término de búsqueda
  const filteredGroups = contactGroups.filter(group => 
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.contacts.some(contact => 
      contact.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Calcular el tamaño de cada burbuja basado en la cantidad de contactos
  const getBubbleSize = (contacts) => {
    const base = 100;
    const size = base + (contacts.length * 6);
    return Math.min(Math.max(size, 80), 220); // Limitar entre 80px y 220px
  };

  // Handle both click and keyboard events for view toggle
  const handleViewToggle = (newView) => (event) => {
    if (event.type === 'click' || 
        (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '))) {
      setView(newView);
    }
  };

  // Handle both click and keyboard events for group selection
  const handleGroupSelect = (groupId) => (event) => {
    if (event.type === 'click' || 
        (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '))) {
      setActiveGroup(activeGroup === groupId ? null : groupId);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 p-4">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-center">
        <h1 className="text-2xl font-bold mb-2 md:mb-0 text-gray-800">Red de Contactos ({getTotalContacts()} personas)</h1>
        <div className="flex space-x-4 items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar contacto o grupo..."
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex space-x-2">
            <button 
              type="button"
              className={`px-3 py-1 rounded-md ${view === 'bubble' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              onClick={handleViewToggle('bubble')}
              onKeyDown={handleViewToggle('bubble')}
              tabIndex={0}
            >
              Burbujas
            </button>
            <button 
              type="button"
              className={`px-3 py-1 rounded-md ${view === 'list' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              onClick={handleViewToggle('list')}
              onKeyDown={handleViewToggle('list')}
              tabIndex={0}
            >
              Lista
            </button>
          </div>
        </div>
      </div>

      {view === 'bubble' ? (
        <div className="flex-1 overflow-auto">
          <div className="flex flex-wrap justify-center gap-4 p-4">
            {filteredGroups.map((group) => (
              <button 
                key={group.id}
                type="button"
                className={`rounded-full flex flex-col items-center justify-center cursor-pointer transition-all
                           ${activeGroup === group.id ? 'ring-4 ring-blue-400' : 'hover:shadow-lg'}`}
                style={{ 
                  width: `${getBubbleSize(group.contacts)}px`, 
                  height: `${getBubbleSize(group.contacts)}px`,
                  backgroundColor: activeGroup === group.id ? '#EBF4FF' : '#fff',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                onClick={handleGroupSelect(group.id)}
                onKeyDown={handleGroupSelect(group.id)}
                tabIndex={0}
              >
                <div className="p-2">
                  {group.icon}
                </div>
                <div className="text-center px-2">
                  <h3 className="font-medium text-sm">{group.name}</h3>
                  <p className="text-xs text-gray-500">{group.contacts.length} contactos</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGroups.map((group) => (
              <button 
                key={group.id} 
                type="button"
                className={`bg-white rounded-lg shadow p-4 cursor-pointer
                          ${activeGroup === group.id ? 'ring-2 ring-blue-500' : 'hover:shadow-md'}`}
                onClick={handleGroupSelect(group.id)}
                onKeyDown={handleGroupSelect(group.id)}
                tabIndex={0}
              >
                <div className="flex items-center mb-3">
                  <div className="mr-3">
                    {group.icon}
                  </div>
                  <div>
                    <h3 className="font-medium">{group.name}</h3>
                    <p className="text-sm text-gray-500">{group.contacts.length} contactos</p>
                  </div>
                </div>
                {activeGroup === group.id && (
                  <div className="mt-2">
                    <ul className="text-sm divide-y">
                      {group.contacts.map((contact) => (
                        <li key={contact} className="py-1">{contact}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeGroup && (
        <div className="mt-4 bg-white rounded-lg shadow p-4">
          <div className="flex items-center mb-2">
            {contactGroups.find(g => g.id === activeGroup)?.icon}
            <h2 className="text-lg font-medium ml-2">
              {contactGroups.find(g => g.id === activeGroup)?.name}
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {contactGroups.find(g => g.id === activeGroup)?.contacts.map((contact) => (
              <div key={contact} className="bg-gray-50 rounded p-2 flex items-center">
                <User size={16} className="mr-2 text-gray-500" />
                <span className="text-sm">{contact}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}