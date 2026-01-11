import { useEffect, useState } from 'react'
import { getUserData, saveUserData, addMedication, deleteMedication } from './utils/api'
import type { City, Medication } from './utils/api'
import { useReminders } from './hooks/useReminders'
import { requestNotificationPermission } from './utils/notifications'

// Список основных городов России с их часовыми поясами
const RUSSIAN_CITIES: City[] = [
  { name: 'Москва', timezone: 'Europe/Moscow' },
  { name: 'Санкт-Петербург', timezone: 'Europe/Moscow' },
  { name: 'Новосибирск', timezone: 'Asia/Novosibirsk' },
  { name: 'Екатеринбург', timezone: 'Asia/Yekaterinburg' },
  { name: 'Казань', timezone: 'Europe/Moscow' },
  { name: 'Нижний Новгород', timezone: 'Europe/Moscow' },
  { name: 'Челябинск', timezone: 'Asia/Yekaterinburg' },
  { name: 'Самара', timezone: 'Europe/Samara' },
  { name: 'Омск', timezone: 'Asia/Omsk' },
  { name: 'Ростов-на-Дону', timezone: 'Europe/Moscow' },
  { name: 'Уфа', timezone: 'Asia/Yekaterinburg' },
  { name: 'Красноярск', timezone: 'Asia/Krasnoyarsk' },
  { name: 'Воронеж', timezone: 'Europe/Moscow' },
  { name: 'Пермь', timezone: 'Asia/Yekaterinburg' },
  { name: 'Волгоград', timezone: 'Europe/Volgograd' },
  { name: 'Краснодар', timezone: 'Europe/Moscow' },
  { name: 'Саратов', timezone: 'Europe/Saratov' },
  { name: 'Тюмень', timezone: 'Asia/Yekaterinburg' },
  { name: 'Тольятти', timezone: 'Europe/Samara' },
  { name: 'Ижевск', timezone: 'Europe/Samara' },
  { name: 'Барнаул', timezone: 'Asia/Barnaul' },
  { name: 'Ульяновск', timezone: 'Europe/Ulyanovsk' },
  { name: 'Иркутск', timezone: 'Asia/Irkutsk' },
  { name: 'Хабаровск', timezone: 'Asia/Vladivostok' },
  { name: 'Ярославль', timezone: 'Europe/Moscow' },
  { name: 'Владивосток', timezone: 'Asia/Vladivostok' },
  { name: 'Махачкала', timezone: 'Europe/Moscow' },
  { name: 'Томск', timezone: 'Asia/Tomsk' },
  { name: 'Оренбург', timezone: 'Asia/Yekaterinburg' },
  { name: 'Кемерово', timezone: 'Asia/Krasnoyarsk' },
  { name: 'Новокузнецк', timezone: 'Asia/Krasnoyarsk' },
  { name: 'Рязань', timezone: 'Europe/Moscow' },
  { name: 'Астрахань', timezone: 'Europe/Astrakhan' },
  { name: 'Набережные Челны', timezone: 'Europe/Moscow' },
  { name: 'Пенза', timezone: 'Europe/Moscow' },
  { name: 'Киров', timezone: 'Europe/Kirov' },
  { name: 'Липецк', timezone: 'Europe/Moscow' },
  { name: 'Чебоксары', timezone: 'Europe/Moscow' },
  { name: 'Калининград', timezone: 'Europe/Kaliningrad' },
  { name: 'Тула', timezone: 'Europe/Moscow' },
  { name: 'Курск', timezone: 'Europe/Moscow' },
  { name: 'Сочи', timezone: 'Europe/Moscow' },
  { name: 'Ставрополь', timezone: 'Europe/Moscow' },
  { name: 'Улан-Удэ', timezone: 'Asia/Irkutsk' },
  { name: 'Магнитогорск', timezone: 'Asia/Yekaterinburg' },
  { name: 'Архангельск', timezone: 'Europe/Moscow' },
  { name: 'Белгород', timezone: 'Europe/Moscow' },
  { name: 'Курган', timezone: 'Asia/Yekaterinburg' },
  { name: 'Мурманск', timezone: 'Europe/Moscow' },
  { name: 'Орёл', timezone: 'Europe/Moscow' },
  { name: 'Смоленск', timezone: 'Europe/Moscow' },
  { name: 'Чита', timezone: 'Asia/Chita' },
  { name: 'Калуга', timezone: 'Europe/Moscow' },
  { name: 'Владикавказ', timezone: 'Europe/Moscow' },
  { name: 'Сургут', timezone: 'Asia/Yekaterinburg' },
  { name: 'Череповец', timezone: 'Europe/Moscow' },
  { name: 'Волжский', timezone: 'Europe/Volgograd' },
  { name: 'Якутск', timezone: 'Asia/Yakutsk' },
  { name: 'Петрозаводск', timezone: 'Europe/Moscow' },
  { name: 'Сыктывкар', timezone: 'Europe/Moscow' },
  { name: 'Нальчик', timezone: 'Europe/Moscow' },
  { name: 'Старый Оскол', timezone: 'Europe/Moscow' },
  { name: 'Грозный', timezone: 'Europe/Moscow' },
  { name: 'Кострома', timezone: 'Europe/Moscow' },
  { name: 'Петропавловск-Камчатский', timezone: 'Asia/Kamchatka' },
  { name: 'Магадан', timezone: 'Asia/Magadan' },
  { name: 'Южно-Сахалинск', timezone: 'Asia/Sakhalin' },
  { name: 'Норильск', timezone: 'Asia/Krasnoyarsk' },
  { name: 'Анадырь', timezone: 'Asia/Anadyr' },
]

const DAYS_OF_WEEK = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']

function App() {
  const [step, setStep] = useState<'city' | 'medication'>('city')
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [medications, setMedications] = useState<Medication[]>([])
  const [currentMedication, setCurrentMedication] = useState<Partial<Medication>>({
    name: '',
    time: '',
    scheduleType: 'everyDay',
    customDays: []
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Запрос разрешения на уведомления при загрузке
  useEffect(() => {
    requestNotificationPermission()
  }, [])

  // Загрузка данных пользователя
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const userData = await getUserData()
        if (userData.city) {
          setSelectedCity(userData.city)
          setStep('medication')
        }
        if (userData.medications) {
          setMedications(userData.medications)
        }
      } catch (err) {
        console.error('Ошибка загрузки данных:', err)
        setError('Не удалось загрузить данные. Убедитесь, что сервер запущен.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Используем хук для напоминаний
  useReminders(medications)

  const handleCitySelect = async (city: City) => {
    setSelectedCity(city)
    setStep('medication')
    try {
      await saveUserData(city, medications)
    } catch (err) {
      console.error('Ошибка сохранения города:', err)
      setError('Не удалось сохранить город')
    }
  }

  const handleAddMedication = async () => {
    if (!currentMedication.name || !currentMedication.time) {
      alert('Заполните название и время приема')
      return
    }

    try {
      setLoading(true)
      const newMedication = await addMedication({
        name: currentMedication.name!,
        time: currentMedication.time!,
        scheduleType: currentMedication.scheduleType || 'everyDay',
        customDays: currentMedication.customDays || []
      })

      setMedications([...medications, newMedication])
      setCurrentMedication({
        name: '',
        time: '',
        scheduleType: 'everyDay',
        customDays: []
      })

      // Сохраняем обновленный список
      await saveUserData(selectedCity, [...medications, newMedication])
    } catch (err) {
      console.error('Ошибка добавления напоминания:', err)
      setError('Не удалось добавить напоминание')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMedication = async (id: string) => {
    try {
      setLoading(true)
      await deleteMedication(id)
      const updatedMedications = medications.filter(m => m.id !== id)
      setMedications(updatedMedications)
      await saveUserData(selectedCity, updatedMedications)
    } catch (err) {
      console.error('Ошибка удаления напоминания:', err)
      setError('Не удалось удалить напоминание')
    } finally {
      setLoading(false)
    }
  }

  const toggleCustomDay = (day: number) => {
    const days = currentMedication.customDays || []
    if (days.includes(day)) {
      setCurrentMedication({
        ...currentMedication,
        customDays: days.filter(d => d !== day)
      })
    } else {
      setCurrentMedication({
        ...currentMedication,
        customDays: [...days, day]
      })
    }
  }

  const filteredCities = RUSSIAN_CITIES.filter(city =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 text-xs mt-2"
            >
              Закрыть
            </button>
          </div>
        )}

        {step === 'city' && (
          <div className="bg-white rounded-lg shadow-xl p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
              Выберите ваш город
            </h1>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Поиск города..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="max-h-96 overflow-y-auto">
              {filteredCities.length === 0 ? (
                <p className="text-center text-gray-500 py-4">Город не найден</p>
              ) : (
                <div className="space-y-2">
                  {filteredCities.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => handleCitySelect(city)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                        selectedCity?.name === city.name
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                      }`}
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'medication' && selectedCity && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  Настройка напоминаний
                </h2>
                <button
                  onClick={() => setStep('city')}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  Изменить город
                </button>
              </div>
              <p className="text-gray-600 mb-6">Город: {selectedCity.name}</p>

              {/* Форма добавления таблетки */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Добавить напоминание
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Название таблеток
                    </label>
                    <input
                      type="text"
                      value={currentMedication.name}
                      onChange={(e) => setCurrentMedication({ ...currentMedication, name: e.target.value })}
                      placeholder="Например: Витамин D"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Время приема
                    </label>
                    <input
                      type="time"
                      value={currentMedication.time}
                      onChange={(e) => setCurrentMedication({ ...currentMedication, time: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      График приема
                    </label>
                    <select
                      value={currentMedication.scheduleType}
                      onChange={(e) => setCurrentMedication({ 
                        ...currentMedication, 
                        scheduleType: e.target.value as Medication['scheduleType'],
                        customDays: e.target.value !== 'custom' ? [] : currentMedication.customDays
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      disabled={loading}
                    >
                      <option value="everyDay">Каждый день</option>
                      <option value="everyOtherDay">Через день</option>
                      <option value="everyTwoDays">Раз в 2 дня</option>
                      <option value="custom">Кастомный режим</option>
                    </select>
                  </div>

                  {currentMedication.scheduleType === 'custom' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Выберите дни недели
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {DAYS_OF_WEEK.map((day, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => toggleCustomDay(index)}
                            disabled={loading}
                            className={`px-4 py-2 rounded-lg border transition-colors ${
                              currentMedication.customDays?.includes(index)
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleAddMedication}
                    disabled={loading}
                    className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Добавление...' : 'Добавить напоминание'}
                  </button>
                </div>
              </div>

              {/* Список добавленных напоминаний */}
              {medications.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Ваши напоминания
                  </h3>
                  <div className="space-y-3">
                    {medications.map((med) => (
                      <div
                        key={med.id}
                        className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 flex justify-between items-start"
                      >
                        <div>
                          <p className="font-semibold text-gray-800">{med.name}</p>
                          <p className="text-sm text-gray-600">Время: {med.time}</p>
                          <p className="text-sm text-gray-600">
                            График: {
                              med.scheduleType === 'everyDay' ? 'Каждый день' :
                              med.scheduleType === 'everyOtherDay' ? 'Через день' :
                              med.scheduleType === 'everyTwoDays' ? 'Раз в 2 дня' :
                              `Кастомный (${med.customDays.map(d => DAYS_OF_WEEK[d]).join(', ')})`
                            }
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteMedication(med.id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-800 text-sm disabled:opacity-50"
                        >
                          Удалить
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {medications.length > 0 && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 text-sm mb-2">
                    ✅ Напоминания настроены! Вы будете получать уведомления в указанное время.
                  </p>
                  <p className="text-green-700 text-xs">
                    Убедитесь, что разрешили уведомления в браузере для корректной работы напоминаний.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
