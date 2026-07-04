using UnityEngine;
using System.Collections.Generic;
using System.Text;
using System.Threading;
using System.Net.WebSockets;

public class AvatarWebSocketClient : MonoBehaviour
{
    private ClientWebSocket webSocket;
    private string serverUrl = "ws://localhost:8000/ws/avatar/unity_client";
    private bool isConnected = false;
    private string currentResponse = "";
    private AudioClip currentAudio;
    
    public enum AvatarState
    {
        Idle,
        Listening,
        Thinking,
        Speaking
    }
    
    private AvatarState currentState = AvatarState.Idle;
    
    void Start()
    {
        ConnectToServer();
    }
    
    async void ConnectToServer()
    {
        webSocket = new ClientWebSocket();
        try
        {
            await webSocket.ConnectAsync(new System.Uri(serverUrl), CancellationToken.None);
            isConnected = true;
            Debug.Log("Connected to backend WebSocket");
            StartCoroutine(ReceiveLoop());
        }
        catch (System.Exception e)
        {
            Debug.LogError($"WebSocket connection failed: {e.Message}");
        }
    }
    
    System.Collections.IEnumerator ReceiveLoop()
    {
        while (isConnected && webSocket != null)
        {
            var buffer = new byte[1024 * 16];
            var result = new WaitForUpdate();
            
            yield return null;
        }
        yield return null;
    }
    
    public void SendQuestion(string question, string eventId = "default")
    {
        if (!isConnected) return;
        
        var message = new Dictionary<string, string>
        {
            {"type", "question"},
            {"text", question},
            {"event_id", eventId}
        };
        
        var json = JsonUtility.ToJson(new SerializationWrapper(message));
        var bytes = Encoding.UTF8.GetBytes(json);
        
        _ = webSocket.SendAsync(
            new ArraySegment<byte>(bytes),
            WebSocketMessageType.Text,
            true,
            CancellationToken.None
        );
    }
    
    public void SetState(AvatarState state)
    {
        currentState = state;
        // Trigger animation change
    }
    
    public AvatarState GetCurrentState() => currentState;
    
    void OnApplicationQuit()
    {
        _ = webSocket?.CloseAsync(WebSocketCloseStatus.NormalClosure, "", CancellationToken.None);
    }
}

[System.Serializable]
public class SerializationWrapper
{
    public string type;
    public string text;
    public string event_id;
    
    public SerializationWrapper(Dictionary<string, string> dict)
    {
        type = dict.GetValueOrDefault("type", "");
        text = dict.GetValueOrDefault("text", "");
        event_id = dict.GetValueOrDefault("event_id", "");
    }
}