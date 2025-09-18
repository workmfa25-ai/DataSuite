from flask import Blueprint, request, jsonify
from flask_cors import CORS
import pandas as pd

routes_bp = Blueprint('routes', __name__)


@routes_bp.route('/search_ship', methods=['GET'])
def search_ship():
    ship_identifier = request.args.get('identifier')
    if not ship_identifier:
        return jsonify({'error': 'No ship identifier provided'}), 400

    df = pd.read_csv('g:\\GIT PROJECTS\\MMSI DATA\\ships_600rows.csv')

    # Search by MMSI or Ship Name
    result = df[(df['mmsi'].astype(str) == ship_identifier) | (df['ship_name'] == ship_identifier)]

    if result.empty:
        return jsonify({'error': 'Ship not found'}), 404

    return jsonify(result.to_dict('records')[0])

@routes_bp.route('/ship_route', methods=['GET'])
def ship_route():
    mmsi = request.args.get('mmsi')
    if not mmsi:
        return jsonify({'error': 'No MMSI provided'}), 400

    # This is a placeholder for fetching route data. 
    # In a real application, you would query a database based on the MMSI.
    # For now, we'll just return some dummy data.
    dummy_route = [
        {'lat': 34.0522, 'lon': -118.2437, 'timestamp': '2025-09-17T10:00:00Z'},
        {'lat': 34.0522, 'lon': -118.2437, 'timestamp': '2025-09-17T11:00:00Z'},
        {'lat': 34.0522, 'lon': -118.2437, 'timestamp': '2025-09-17T12:00:00Z'},
    ]

    return jsonify(dummy_route)
