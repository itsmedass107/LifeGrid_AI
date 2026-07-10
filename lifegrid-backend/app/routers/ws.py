from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.websocket.manager import ws_manager

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/live")
async def live_feed(websocket: WebSocket):
    """
    Single realtime channel for the whole app: sensor_update, incident_created,
    incident_updated, and device_status messages all flow through here so the
    frontend only maintains one socket connection.
    """
    await ws_manager.connect(websocket)
    try:
        while True:
            # We don't require client->server messages, but must await recv
            # to detect disconnects promptly.
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception:
        ws_manager.disconnect(websocket)
