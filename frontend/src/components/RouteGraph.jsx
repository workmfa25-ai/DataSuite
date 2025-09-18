import React from 'react';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement, // Added for Pie Chart
  BarElement, // Added for Bar Chart
} from 'chart.js';
import { generateRandomColors } from '../utils/chartUtils';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement, // Registered for Pie Chart
  BarElement, // Registered for Bar Chart
);

const RouteGraph = ({ routeData, shipDetails }) => {
  if (!routeData || routeData.length === 0) {
    return (
      <div className="p-4 text-center text-gray-600">
        No route data available to display a graph.
      </div>
    );
  }

  // --- Line Chart Data (Speed Over Ground) ---
  const sogLabels = routeData.map(point => new Date(point.timestamp).toLocaleString());
  const sogData = routeData.map(point => point.sog);

  const lineChartData = {
    labels: sogLabels,
    datasets: [
      {
        label: 'Speed Over Ground (knots)',
        data: sogData,
        borderColor: '#4299e1', // Blue-500
        backgroundColor: 'rgba(66, 153, 225, 0.2)', // Blue-500 with transparency
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 7,
        pointBackgroundColor: '#4299e1',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000, // milliseconds
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#2d3748', // Gray-800
          font: { size: 14 },
        },
      },
      title: {
        display: true,
        text: `Speed Over Ground for ${shipDetails?.SHIP_NAME || 'Unknown Ship'}`,
        color: '#2d3748', // Gray-800
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(45, 55, 72, 0.9)', // Gray-800 with transparency
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#4299e1',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y.toFixed(1) + ' knots';
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time',
          color: '#4a5568', // Gray-700
          font: { size: 12 },
        },
        ticks: {
          color: '#4a5568', // Gray-700
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Speed (knots)',
          color: '#4a5568', // Gray-700
          font: { size: 12 },
        },
        ticks: {
          color: '#4a5568', // Gray-700
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
      },
    },
  };

  // --- Pie Chart Data (Destination Distribution) ---
  const destinationCounts = {};
  routeData.forEach(point => {
    const dest = point.destination || 'Unknown';
    destinationCounts[dest] = (destinationCounts[dest] || 0) + 1;
  });

  const pieChartLabels = Object.keys(destinationCounts);
  const pieChartDataValues = Object.values(destinationCounts);

  

  const pieChartColors = generateRandomColors(pieChartLabels.length);

  const pieChartData = {
    labels: pieChartLabels,
    datasets: [
      {
        data: pieChartDataValues,
        backgroundColor: pieChartColors,
        borderColor: '#fff', // White border for contrast
        borderWidth: 2,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000, // milliseconds
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#2d3748', // Gray-800
          font: { size: 14 },
        },
      },
      title: {
        display: true,
        text: `Destination Distribution for ${shipDetails?.SHIP_NAME || 'Unknown Ship'}`,
        color: '#2d3748', // Gray-800
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        backgroundColor: 'rgba(45, 55, 72, 0.9)', // Gray-800 with transparency
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#f6ad55', // Orange-400
        borderWidth: 1,
      }
    },
  };

  // --- Bar Chart Data (Average Speed per Destination) ---
  const destinationSpeedSums = {};
  const destinationSpeedCounts = {};

  routeData.forEach(point => {
    const dest = point.destination || 'Unknown';
    if (point.sog !== null && point.sog !== undefined) {
      destinationSpeedSums[dest] = (destinationSpeedSums[dest] || 0) + point.sog;
      destinationSpeedCounts[dest] = (destinationSpeedCounts[dest] || 0) + 1;
    }
  });

  const barChartLabels = Object.keys(destinationSpeedSums);
  const barChartDataValues = barChartLabels.map(dest => {
    const sum = destinationSpeedSums[dest];
    const count = destinationSpeedCounts[dest];
    return count > 0 ? (sum / count).toFixed(1) : 0;
  });

  const barChartColors = generateRandomColors(barChartLabels.length);

  const barChartData = {
    labels: barChartLabels,
    datasets: [
      {
        label: 'Average Speed (knots)',
        data: barChartDataValues,
        backgroundColor: barChartColors,
        borderColor: '#fff',
        borderWidth: 1,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000, // milliseconds
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#2d3748', // Gray-800
          font: { size: 14 },
        },
      },
      title: {
        display: true,
        text: `Average Speed per Destination for ${shipDetails?.SHIP_NAME || 'Unknown Ship'}`,
        color: '#2d3748', // Gray-800
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(45, 55, 72, 0.9)', // Gray-800 with transparency
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#68d391', // Green-400
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Destination',
          color: '#4a5568', // Gray-700
          font: { size: 12 },
        },
        ticks: {
          color: '#4a5568', // Gray-700
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Average Speed (knots)',
          color: '#4a5568', // Gray-700
          font: { size: 12 },
        },
        ticks: {
          color: '#4a5568', // Gray-700
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
        },
      },
    },
  };

  return (
    <div className="p-6 bg-gray-50 text-gray-900 h-full flex flex-col rounded-lg shadow-xl">
      <h3 className="text-3xl font-extrabold mb-8 text-gray-800 text-center animate-fadeInDown">Route Analysis for {shipDetails?.SHIP_NAME || 'Unknown Ship'}</h3>
      <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="chart-card bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 ease-in-out flex flex-col justify-center items-center transform hover:scale-105 animate-fadeInLeft">
          <Line data={lineChartData} options={lineChartOptions} />
        </div>
        <div className="chart-card bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 ease-in-out flex flex-col justify-center items-center transform hover:scale-105 animate-fadeInRight">
          <Pie data={pieChartData} options={pieChartOptions} />
        </div>
        <div className="chart-card bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 ease-in-out flex flex-col justify-center items-center lg:col-span-2 transform hover:scale-105 animate-fadeInUp">
          <Bar data={barChartData} options={barChartOptions} />
        </div>
      </div>
    </div>
  );
}

export default RouteGraph;