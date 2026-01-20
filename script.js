// Константы для физических расчетов
const PHYSICAL_CONSTANTS = {
    AVOGADRO: 6.02214076e23, // моль⁻¹
    EV_TO_JOULE: 1.602176634e-19, // 1 эВ в Дж
    MEV_TO_JOULE: 1.602176634e-13, // 1 МэВ в Дж
    BQ_TO_CI: 3.7e10, // 1 Ки = 3.7×10¹⁰ Бк
    TNT_EQUIVALENT: 4.184e9, // 1 кт ТНТ = 4.184×10¹² Дж
    BOLTZMANN: 1.380649e-23, // Дж/К
    ATOMIC_MASS_U235: 235.0439299, // г/моль
    YEAR_TO_SECONDS: 365.25 * 24 * 3600
};

// Данные изотопов (реальные физические данные)
const ISOTOPES = {
    U235: {
        name: "Уран-235",
        halfLifeYears: 7.04e8,
        decayType: "α-распад",
        decayEnergy: 4.68, // МэВ
        color: "#3b82f6",
        atomicMass: 235.0439299
    },
    U238: {
        name: "Уран-238",
        halfLifeYears: 4.468e9,
        decayType: "α-распад",
        decayEnergy: 4.27,
        color: "#1d4ed8",
        atomicMass: 238.0507882
    },
    Pu239: {
        name: "Плутоний-239",
        halfLifeYears: 2.41e4,
        decayType: "α-распад",
        decayEnergy: 5.24,
        color: "#7c3aed",
        atomicMass: 239.0521634
    },
    Ra226: {
        name: "Радий-226",
        halfLifeYears: 1600,
        decayType: "α-распад",
        decayEnergy: 4.87,
        color: "#10b981",
        atomicMass: 226.0254098
    },
    Co60: {
        name: "Кобальт-60",
        halfLifeYears: 5.271,
        decayType: "β⁻-распад",
        decayEnergy: 2.82,
        color: "#ef4444",
        atomicMass: 59.9338171
    },
    Cs137: {
        name: "Цезий-137",
        halfLifeYears: 30.08,
        decayType: "β⁻-распад",
        decayEnergy: 1.18,
        color: "#f59e0b",
        atomicMass: 136.907089
    }
};

// Глобальные переменные
let currentIsotope = ISOTOPES.U235;
let charts = {};

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    initializeIsotopeButtons();
    initializeCharts();
    setupEventListeners();
    updateAllCalculations();
});

// Инициализация кнопок изотопов
function initializeIsotopeButtons() {
    document.querySelectorAll('.isotope-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.isotope-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const isotopeKey = this.dataset.isotope;
            currentIsotope = ISOTOPES[isotopeKey];
            
            // Обновляем информацию об изотопе
            updateIsotopeInfo();
            
            // Обновляем все расчеты
            updateAllCalculations();
        });
    });
}

// Обновление информации об изотопе
function updateIsotopeInfo() {
    document.getElementById('currentIsotope').textContent = currentIsotope.name;
    document.getElementById('isotopeDecayType').textContent = currentIsotope.decayType;
    
    // Форматируем период полураспада
    let halfLifeDisplay;
    if (currentIsotope.halfLifeYears < 1) {
        halfLifeDisplay = `${(currentIsotope.halfLifeYears * 365.25).toFixed(0)} дней`;
    } else if (currentIsotope.halfLifeYears < 1000) {
        halfLifeDisplay = `${currentIsotope.halfLifeYears.toFixed(2)} лет`;
    } else {
        halfLifeDisplay = `${currentIsotope.halfLifeYears.toExponential(2)} лет`;
    }
    
    document.getElementById('isotopeHalfLife').textContent = `T₁/₂ = ${halfLifeDisplay}`;
    document.getElementById('isotopeEnergy').textContent = `E = ${currentIsotope.decayEnergy} МэВ`;
}

// Настройка графиков
function initializeCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#cbd5e1',
                    font: {
                        size: 12
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#60a5fa',
                bodyColor: '#cbd5e1',
                borderColor: '#3b82f6',
                borderWidth: 1,
                cornerRadius: 6,
                callbacks: {
                    label: function(context) {
                        return `${context.dataset.label}: ${formatScientific(context.parsed.y)}`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(100, 116, 139, 0.3)'
                },
                ticks: {
                    color: '#94a3b8'
                },
                title: {
                    display: true,
                    color: '#cbd5e1',
                    font: {
                        size: 14
                    }
                }
            },
            y: {
                grid: {
                    color: 'rgba(100, 116, 139, 0.3)'
                },
                ticks: {
                    color: '#94a3b8',
                    callback: function(value) {
                        return formatScientific(value);
                    }
                },
                title: {
                    display: true,
                    color: '#cbd5e1',
                    font: {
                        size: 14
                    }
                }
            }
        },
        interaction: {
            intersect: false,
            mode: 'index'
        },
        elements: {
            line: {
                tension: 0.4
            }
        }
    };
    
    // График радиоактивного распада
    charts.decay = new Chart(document.getElementById('decayChart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Количество ядер N(t)',
                data: [],
                borderColor: currentIsotope.color,
                backgroundColor: currentIsotope.color.replace(')', ', 0.1)').replace('rgb', 'rgba'),
                borderWidth: 3,
                fill: true
            }]
        },
        options: chartOptions
    });
    
    // График цепной реакции
    charts.chain = new Chart(document.getElementById('chainReactionChart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Количество нейтронов',
                data: [],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true
            }]
        },
        options: chartOptions
    });
    
    // График поколений нейтронов
    charts.neutronGenerations = new Chart(document.getElementById('neutronGenerationsChart'), {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Нейтроны в поколении',
                data: [],
                backgroundColor: 'rgba(245, 158, 11, 0.7)',
                borderColor: '#f59e0b',
                borderWidth: 2
            }]
        },
        options: {
            ...chartOptions,
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    type: 'logarithmic'
                }
            }
        }
    });
    
    // График накопленной энергии
    charts.energyGenerations = new Chart(document.getElementById('energyGenerationsChart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Накопленная энергия (МэВ)',
                data: [],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 3,
                fill: true
            }]
        },
        options: {
            ...chartOptions,
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    type: 'logarithmic'
                }
            }
        }
    });
    
    // График сравнения энергии
    charts.energyComparison = new Chart(document.getElementById('energyComparisonChart'), {
        type: 'bar',
        data: {
            labels: ['Ядерное деление (U-235)', 'Аннигиляция материи', 'Термоядерный синтез', 'Уран-235', 'Плутоний-239', 'Уголь', 'Бензин', 'Тротил'],
            datasets: [{
                label: 'Энерговыделение (МДж/кг)',
                data: [8.2e7, 9e10, 3.4e8, 8.2e7, 8.3e7, 24, 46, 4.6],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(139, 92, 246, 0.6)',
                    'rgba(148, 163, 184, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.6)'
                ],
                borderColor: [
                    '#3b82f6',
                    '#8b5cf6',
                    '#ef4444',
                    '#3b82f6',
                    '#8b5cf6',
                    '#94a3b8',
                    '#f59e0b',
                    '#ef4444'
                ],
                borderWidth: 2
            }]
        },
        options: {
            ...chartOptions,
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    type: 'logarithmic',
                    title: {
                        display: true,
                        text: 'Энергия (МДж/кг, логарифмическая шкала)'
                    }
                }
            },
            plugins: {
                ...chartOptions.plugins,
                tooltip: {
                    ...chartOptions.plugins.tooltip,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            if (value >= 1e6) {
                                return `${context.dataset.label}: ${(value / 1e6).toFixed(1)}×10⁶ МДж/кг`;
                            } else if (value >= 1e3) {
                                return `${context.dataset.label}: ${(value / 1e3).toFixed(1)}×10³ МДж/кг`;
                            } else {
                                return `${context.dataset.label}: ${value.toFixed(1)} МДж/кг`;
                            }
                        }
                    }
                }
            }
        }
    });
}

// Настройка слушателей событий
function setupEventListeners() {
    // Радиоактивный распад
    document.getElementById('initialNuclei').addEventListener('input', updateDecayChart);
    document.getElementById('timeScale').addEventListener('input', updateDecayChart);
    
    // Цепная реакция
    document.getElementById('kEffective').addEventListener('input', updateChainReactionChart);
    document.getElementById('neutronGenerationTime').addEventListener('input', updateChainReactionChart);
    document.getElementById('initialNeutrons').addEventListener('input', updateChainReactionChart);
    
    // Критическая масса
    document.getElementById('calculateCritical').addEventListener('click', calculateCriticalParameters);
    
    // Энергетический выход
    document.getElementById('fissileMass').addEventListener('input', updateEnergyOutput);
    document.getElementById('fissionEfficiency').addEventListener('input', updateEnergyOutput);
    document.getElementById('energyPerFission').addEventListener('change', updateEnergyOutput);
    document.getElementById('calculateEnergy').addEventListener('click', updateEnergyOutput);
    
    // Динамика поколений
    document.getElementById('generationsK').addEventListener('input', updateGenerationsChart);
    document.getElementById('maxGenerations').addEventListener('input', updateGenerationsChart);
    document.getElementById('neutronsPerFission').addEventListener('change', updateGenerationsChart);
}

// Форматирование научных чисел
function formatScientific(value) {
    if (value === 0) return '0';
    if (value < 0.001 || value > 1000000) {
        const exp = Math.floor(Math.log10(Math.abs(value)));
        const coeff = value / Math.pow(10, exp);
        return `${coeff.toFixed(2)}×10^${exp}`;
    }
    return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Обновление графика радиоактивного распада
function updateDecayChart() {
    const N0 = parseFloat(document.getElementById('initialNuclei').value);
    const periods = parseFloat(document.getElementById('timeScale').value);
    
    // Обновляем отображение значений
    document.getElementById('initialNucleiValue').textContent = formatScientific(N0);
    document.getElementById('timeScaleValue').textContent = `${periods.toFixed(1)} периодов полураспада`;
    
    // Константа распада (λ) из периода полураспада
    const halfLifeSeconds = currentIsotope.halfLifeYears * PHYSICAL_CONSTANTS.YEAR_TO_SECONDS;
    const decayConstant = Math.log(2) / halfLifeSeconds; // λ = ln(2) / T₁/₂
    
    // Время моделирования
    const totalTime = periods * halfLifeSeconds;
    const points = 100;
    
    // Рассчитываем данные
    const times = [];
    const nuclei = [];
    
    for (let i = 0; i <= points; i++) {
        const t = (i / points) * totalTime;
        const N = N0 * Math.exp(-decayConstant * t);
        times.push(t);
        nuclei.push(N);
    }
    
    // Обновляем график
    charts.decay.data.labels = times.map(t => formatTime(t));
    charts.decay.data.datasets[0].data = nuclei;
    charts.decay.data.datasets[0].borderColor = currentIsotope.color;
    charts.decay.data.datasets[0].backgroundColor = 
        currentIsotope.color.replace(')', ', 0.1)').replace('rgb', 'rgba');
    
    charts.decay.options.scales.x.title.text = `Время (${getTimeUnit(totalTime)})`;
    charts.decay.options.scales.y.title.text = 'Количество ядер N(t)';
    charts.decay.update();
    
    // Обновляем результаты
    updateDecayResults(N0, decayConstant, totalTime);
}

// Обновление результатов распада
function updateDecayResults(N0, lambda, totalTime) {
    const remainingNuclei = N0 * Math.exp(-lambda * totalTime);
    const decayedNuclei = N0 - remainingNuclei;
    const currentActivity = lambda * remainingNuclei; // Бк
    
    // Рассчитываем энергию
    const energyPerDecay = currentIsotope.decayEnergy * PHYSICAL_CONSTANTS.MEV_TO_JOULE; // Дж
    const releasedEnergy = decayedNuclei * energyPerDecay;
    
    // Обновляем отображение
    document.getElementById('decayConstant').textContent = 
        `${formatScientific(lambda)} с⁻¹ (${formatScientific(lambda * PHYSICAL_CONSTANTS.YEAR_TO_SECONDS)} год⁻¹)`;
    
    document.getElementById('meanLifetime').textContent = 
        formatTime(1 / lambda);
    
    document.getElementById('remainingNuclei').textContent = 
        formatScientific(remainingNuclei);
    
    document.getElementById('decayedNuclei').textContent = 
        formatScientific(decayedNuclei);
    
    document.getElementById('currentActivity').textContent = 
        `${formatScientific(currentActivity)} Бк (${formatScientific(currentActivity / PHYSICAL_CONSTANTS.BQ_TO_CI)} Ки)`;
    
    document.getElementById('releasedEnergy').textContent = 
        `${formatScientific(releasedEnergy)} Дж`;
}

// Обновление графика цепной реакции
function updateChainReactionChart() {
    const k = parseFloat(document.getElementById('kEffective').value);
    const logTau = parseFloat(document.getElementById('neutronGenerationTime').value);
    const tau = Math.pow(10, logTau); // секунды
    const N0 = parseFloat(document.getElementById('initialNeutrons').value);
    
    // Обновляем отображение
    document.getElementById('kEffectiveValue').textContent = k.toFixed(2);
    document.getElementById('neutronGenerationValue').textContent = 
        `${formatScientific(tau)} с`;
    document.getElementById('initialNeutronsValue').textContent = N0;
    
    // Индикатор режима
    updateRegimeIndicator(k);
    
    // Рассчитываем данные
    const alpha = (k - 1) / tau; // параметр роста
    const points = 100;
    const maxTime = Math.min(100 * tau, 0.01); // ограничиваем время
    
    const times = [];
    const neutrons = [];
    
    for (let i = 0; i <= points; i++) {
        const t = (i / points) * maxTime;
        const N = N0 * Math.exp(alpha * t);
        times.push(t * 1e6); // в микросекундах
        neutrons.push(N);
    }
    
    // Обновляем график
    charts.chain.data.labels = times.map(t => t.toFixed(2));
    charts.chain.data.datasets[0].data = neutrons;
    
    // Цвет в зависимости от режима
    let color;
    if (k < 1) color = '#ef4444';
    else if (Math.abs(k - 1) < 0.01) color = '#f59e0b';
    else color = '#10b981';
    
    charts.chain.data.datasets[0].borderColor = color;
    charts.chain.data.datasets[0].backgroundColor = color.replace(')', ', 0.1)').replace('rgb', 'rgba');
    
    charts.chain.options.scales.x.title.text = 'Время (мкс)';
    charts.chain.options.scales.y.title.text = 'Количество нейтронов';
    
    charts.chain.update();
}

// Индикатор режима цепной реакции
function updateRegimeIndicator(k) {
    const sub = document.getElementById('regimeSub');
    const crit = document.getElementById('regimeCrit');
    const superCrit = document.getElementById('regimeSuper');
    
    [sub, crit, superCrit].forEach(el => el.classList.remove('active'));
    
    if (k < 0.99) sub.classList.add('active');
    else if (k >= 0.99 && k <= 1.01) crit.classList.add('active');
    else superCrit.classList.add('active');
}

// Расчет критических параметров
function calculateCriticalParameters() {
    const density = parseFloat(document.getElementById('materialDensity').value); // г/см³
    const kInf = parseFloat(document.getElementById('neutronMultiplication').value); // k∞
    const D = parseFloat(document.getElementById('neutronDiffusion').value); // см
    
    // Упрощенная формула для критического радиуса сферы
    // R_crit = π * sqrt(D / ((k∞ - 1) * Σa))
    // Для U-235: Σa ≈ 0.2 см⁻¹
    
    const sigmaA = 0.2; // макроскопическое сечение поглощения, см⁻¹
    const criticalRadius = Math.PI * Math.sqrt(D / ((kInf - 1) * sigmaA)); // см
    
    // Объем и масса
    const criticalVolume = (4/3) * Math.PI * Math.pow(criticalRadius, 3); // см³
    const criticalMass = (criticalVolume * density) / 1000; // кг
    
    // С отражателем нейтронов масса уменьшается в ~3 раза
    const criticalMassReflected = criticalMass / 3;
    
    // Обновляем результаты
    document.getElementById('criticalRadius').textContent = 
        `${criticalRadius.toFixed(1)} см`;
    document.getElementById('criticalMass').textContent = 
        `${criticalMass.toFixed(1)} кг`;
    document.getElementById('criticalMassReflected').textContent = 
        `${criticalMassReflected.toFixed(1)} кг`;
}

// Обновление энергетического выхода
function updateEnergyOutput() {
    const mass = parseFloat(document.getElementById('fissileMass').value); // кг
    const efficiency = parseFloat(document.getElementById('fissionEfficiency').value) / 100;
    const energyPerFission = parseFloat(document.getElementById('energyPerFission').value); // Дж
    
    // Обновляем отображение
    document.getElementById('fissileMassValue').textContent = `${mass} кг U-235`;
    document.getElementById('fissionEfficiencyValue').textContent = `${(efficiency * 100).toFixed(1)}%`;
    
    // Рассчитываем количество атомов
    const moles = (mass * 1000) / currentIsotope.atomicMass; // моль
    const atoms = moles * PHYSICAL_CONSTANTS.AVOGADRO;
    
    // Количество делений
    const fissions = atoms * efficiency;
    
    // Выделенная энергия
    const totalEnergyJ = fissions * energyPerFission; // Дж
    const totalEnergyTJ = totalEnergyJ / 1e12; // ТДж
    
    // Тротиловый эквивалент
    const tntEquivalent = totalEnergyJ / PHYSICAL_CONSTANTS.TNT_EQUIVALENT; // кт
    
    // Оценочная температура
    const fireballTemp = Math.pow(totalEnergyJ, 1/3) * 1e4; // упрощенная оценка
    
    // Обновляем результаты
    document.getElementById('totalFissions').textContent = 
        formatScientific(fissions);
    
    document.getElementById('totalEnergyJ').textContent = 
        formatScientific(totalEnergyJ);
    
    document.getElementById('totalEnergyTJ').textContent = 
        `${(totalEnergyTJ / 1000).toFixed(1)} ПДж (${totalEnergyTJ.toFixed(0)} ТДж)`;
    
    document.getElementById('tntEquivalent').textContent = 
        `${tntEquivalent.toFixed(1)} кт`;
    
    document.getElementById('fireballTemp').textContent = 
        `~${formatScientific(fireballTemp)} К`;
}

// Обновление графика поколений
function updateGenerationsChart() {
    const k = parseFloat(document.getElementById('generationsK').value);
    const maxGenerations = parseInt(document.getElementById('maxGenerations').value);
    const neutronsPerFission = parseFloat(document.getElementById('neutronsPerFission').value);
    
    // Обновляем отображение
    document.getElementById('generationsKValue').textContent = k.toFixed(1);
    document.getElementById('maxGenerationsValue').textContent = maxGenerations;
    
    // Рассчитываем данные
    const generations = [];
    const neutronCounts = [];
    const energyAccumulated = [];
    
    let neutrons = 1; // начальное количество
    let totalEnergy = 0;
    const energyPerFission = 200; // МэВ
    
    for (let n = 0; n <= maxGenerations; n++) {
        generations.push(`n=${n}`);
        neutronCounts.push(neutrons);
        
        // Энергия этого поколения
        const energyThisGen = neutrons * energyPerFission;
        totalEnergy += energyThisGen;
        energyAccumulated.push(totalEnergy);
        
        // Следующее поколение
        neutrons = Math.floor(neutrons * k);
    }
    
    // Обновляем графики
    charts.neutronGenerations.data.labels = generations;
    charts.neutronGenerations.data.datasets[0].data = neutronCounts;
    
    charts.energyGenerations.data.labels = generations;
    charts.energyGenerations.data.datasets[0].data = energyAccumulated;
    
    charts.neutronGenerations.update();
    charts.energyGenerations.update();
}

// Вспомогательные функции
function formatTime(seconds) {
    if (seconds < 1e-6) {
        return `${(seconds * 1e9).toFixed(1)} нс`;
    } else if (seconds < 1e-3) {
        return `${(seconds * 1e6).toFixed(1)} мкс`;
    } else if (seconds < 1) {
        return `${(seconds * 1e3).toFixed(1)} мс`;
    } else if (seconds < 60) {
        return `${seconds.toFixed(1)} с`;
    } else if (seconds < 3600) {
        return `${(seconds / 60).toFixed(1)} мин`;
    } else if (seconds < 86400) {
        return `${(seconds / 3600).toFixed(1)} ч`;
    } else if (seconds < 31536000) {
        return `${(seconds / 86400).toFixed(1)} дней`;
    } else {
        return `${(seconds / 31536000).toFixed(1)} лет`;
    }
}

function getTimeUnit(seconds) {
    if (seconds < 1) return 'с';
    if (seconds < 60) return 'с';
    if (seconds < 3600) return 'мин';
    if (seconds < 86400) return 'ч';
    if (seconds < 31536000) return 'дней';
    return 'лет';
}

// Обновление всех расчетов
function updateAllCalculations() {
    updateIsotopeInfo();
    updateDecayChart();
    updateChainReactionChart();
    updateEnergyOutput();
    updateGenerationsChart();
}