from flask import Blueprint, jsonify, request
from flask_cors import CORS
from sqlalchemy import text
from models import db

ships_bp = Blueprint("ships", __name__)
CORS(ships_bp)

# Get current ship positions for map display
@ships_bp.route("/", methods=["GET"])
def get_ships():
    # Optional parameters for filtering - Allow large limits for showing all ships
    limit = request.args.get("limit", default=100, type=int)
    
    # For performance, cap the maximum limit but allow up to 150,000 ships
    if limit > 150000:
        limit = 150000
    
    # Get the latest position for each ship (MMSI)
    query = text("""
        WITH latest_positions AS (
            SELECT DISTINCT ON (mmsi) 
                mmsi,
                latitude,
                longitude,
                ship_name,
                ship_type,
                sog,
                cog,
                true_heading,
                destination,
                draught,
                length,
                beam as width,
                rec_time,
                eta
            FROM ais_data 
            WHERE mmsi IS NOT NULL 
            AND latitude IS NOT NULL AND longitude IS NOT NULL
            AND latitude BETWEEN -90 AND 90 
            AND longitude BETWEEN -180 AND 180
            ORDER BY mmsi, rec_time DESC
        )
        SELECT * FROM latest_positions
        WHERE latitude != 0 AND longitude != 0
        ORDER BY rec_time DESC
        LIMIT :limit
    """)
    
    result = db.session.execute(query, {"limit": limit}).fetchall()
    
    ships = []
    for row in result:
        ships.append({
            "mmsi": str(row[0]),
            "name": row[3] or f"Vessel {row[0]}",
            "lat": float(row[1]) if row[1] else 0.0,
            "lon": float(row[2]) if row[2] else 0.0,
            "shipType": row[4] or "Unknown",
            "sog": float(row[5]) if row[5] else 0.0,
            "cog": float(row[6]) if row[6] else 0.0,
            "heading": float(row[7]) if row[7] else float(row[6]) if row[6] else 0.0,
            "destination": row[8] or "Unknown",
            "draught": float(row[9]) if row[9] else 0.0,
            "length": float(row[10]) if row[10] else 0.0,
            "width": float(row[11]) if row[11] else 0.0,
            "lastUpdate": str(row[12]) if row[12] else "",
            "eta": row[13] or ""
        })
    
    return jsonify(ships)

# Get details for a single ship by MMSI
@ships_bp.route("/details", methods=["GET"])
def get_ship_details():
    mmsi = request.args.get("mmsi", type=int)
    ship_name = request.args.get("shipName")

    if not mmsi and not ship_name:
        return jsonify({"message": "Either MMSI or shipName must be provided."}), 400

    query_params = {}
    where_clause = ""

    if mmsi:
        where_clause = "WHERE mmsi = :mmsi"
        query_params["mmsi"] = mmsi
    elif ship_name:
        where_clause = "WHERE ship_name ILIKE :ship_name" # ILIKE for case-insensitive search
        query_params["ship_name"] = f"%{ship_name}%" # Partial match

    query = text(f"""
        SELECT DISTINCT ON (mmsi) 
            mmsi,
            latitude,
            longitude,
            ship_name,
            ship_type,
            sog,
            cog,
            true_heading,
            destination,
            draught,
            length,
            beam as width,
            rec_time,
            eta
        FROM ais_data 
        {where_clause}
        ORDER BY mmsi, rec_time DESC
    """)
    
    result = db.session.execute(query, query_params).fetchone()
    
    if result:
        ship_details = {
            "MMSI": str(result[0]),
            "LATITUDE": float(result[1]) if result[1] else 0.0,
            "LONGITUDE": float(result[2]) if result[2] else 0.0,
            "SHIP_NAME": result[3] or f"Vessel {result[0]}",
            "SHIP_TYPE": result[4] or "Unknown",
            "SOG": float(result[5]) if result[5] else 0.0,
            "COG": float(result[6]) if result[6] else 0.0,
            "HEADING": float(result[7]) if result[7] else float(result[6]) if result[6] else 0.0,
            "DESTINATION": result[8] or "Unknown",
            "DRAUGHT": float(result[9]) if result[9] else 0.0,
            "LENGTH": float(result[10]) if result[10] else 0.0,
            "WIDTH": float(result[11]) if result[11] else 0.0,
            "LAST_UPDATE": str(result[12]) if result[12] else "",
            "ETA": result[13] or ""
        }
        return jsonify(ship_details)
    else:
        return jsonify({"message": "Ship not found"}), 404

# Get ship history (route) by MMSI
@ships_bp.route("/<int:mmsi>/route", methods=["GET"])
def get_ship_route(mmsi):
    query = text("""
        SELECT rec_time, latitude, longitude, sog, destination
        FROM ais_data 
        WHERE mmsi = :mmsi
        ORDER BY rec_time ASC
        LIMIT 500
    """)
    
    result = db.session.execute(query, {"mmsi": mmsi}).fetchall()
    
    route_data = []
    for row in result:
        route_data.append({
            "timestamp": str(row[0]),
            "lat": float(row[1]) if row[1] else 0.0,
            "lon": float(row[2]) if row[2] else 0.0,
            "sog": float(row[3]) if row[3] else 0.0,
            "destination": row[4] or "Unknown"
        })
    
    return jsonify(route_data)

# Original ship_history endpoint, now deprecated or can be removed if get_ship_route replaces it
# @ships_bp.route("/<int:mmsi>")
# def ship_history(mmsi):
#     query = text("""
#         SELECT rec_time, latitude, longitude, sog, destination
#         FROM ais_data 
#         WHERE mmsi = :mmsi
#         ORDER BY rec_time DESC
#         LIMIT 100
#     """)
    
#     result = db.session.execute(query, {"mmsi": mmsi}).fetchall()
    
#     data = []
#     for row in result:
#         data.append({
#             "rec_time": str(row[0]),
#             "latitude": float(row[1]) if row[1] else 0.0,
#             "longitude": float(row[2]) if row[2] else 0.0,
#             "sog": float(row[3]) if row[3] else 0.0,
#             "destination": row[4] or "Unknown"
#         })
    
#     return jsonify(data)