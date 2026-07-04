using UnityEngine;
using System.Collections;
using System.Collections.Generic;

public class AvatarStateManager : MonoBehaviour
{
    public enum AvatarState
    {
        Idle,
        Listening,
        Thinking,
        Speaking
    }
    
    public AvatarState currentState = AvatarState.Idle;
    public Animator animator;
    public AudioSource audioSource;
    public UnityEngine.UI.Text subtitleText;
    
    [Header("Animations")]
    public string idleAnim = "Idle";
    public string listeningAnim = "Listen";
    public string thinkingAnim = "Think";
    public string speakingAnim = "Speak";
    
    private AudioClip lipSyncClip;
    private float[] audioSamples = new float[1024];
    private SkinnedMeshRenderer lipMesh;
    
    void Start()
    {
        lipMesh = GetComponentInChildren<SkinnedMeshRenderer>();
        SetState(AvatarState.Idle);
    }
    
    void Update()
    {
        if (currentState == AvatarState.Speaking && lipSyncClip != null)
        {
            UpdateLipSync();
        }
    }
    
    public void SetState(AvatarState newState)
    {
        if (currentState == newState) return;
        
        currentState = newState;
        
        switch (newState)
        {
            case AvatarState.Idle:
                animator?.Play(idleAnim);
                break;
            case AvatarState.Listening:
                animator?.Play(listeningAnim);
                break;
            case AvatarState.Thinking:
                animator?.Play(thinkingAnim);
                break;
            case AvatarState.Speaking:
                animator?.Play(speakingAnim);
                break;
        }
    }
    
    public void DisplaySubtitle(string text)
    {
        if (subtitleText != null)
        {
            subtitleText.text = text;
        }
    }
    
    public void PlaySpeech(string audioUrl)
    {
        StartCoroutine(LoadAndPlayAudio(audioUrl));
    }
    
    IEnumerator LoadAndPlayAudio(string url)
    {
        SetState(AvatarState.Speaking);
        
        using (var www = new WWW(url))
        {
            while (!www.isDone) yield return null;
            
            lipSyncClip = www.GetAudioClip(false);
            audioSource.clip = lipSyncClip;
            audioSource.Play();
            
            while (audioSource.isPlaying) yield return null;
            
            SetState(AvatarState.Idle);
            DisplaySubtitle("");
        }
    }
    
    void UpdateLipSync()
    {
        if (lipMesh == null || lipSyncClip == null) return;
        
        int lipIndex = -1;
        for (int i = 0; i < lipMesh.bones.Length; i++)
        {
            if (lipMesh.bones[i].name.ToLower().Contains("lip") || 
                lipMesh.bones[i].name.ToLower().Contains("mouth"))
            {
                lipIndex = i;
                break;
            }
        }
        
        if (lipIndex >= 0)
        {
            float amplitude = GetAudioAmplitude();
            var rotation = lipMesh.bones[lipIndex].localRotation.eulerAngles;
            rotation.x = Mathf.Lerp(0, 20, amplitude);
            lipMesh.bones[lipIndex].localRotation = Quaternion.Euler(rotation);
        }
    }
    
    float GetAudioAmplitude()
    {
        if (lipSyncClip == null) return 0;
        
        int position = 0;
        if (audioSource != null && audioSource.clip != null)
        {
            position = (int)(audioSource.time * lipSyncClip.frequency);
        }
        
        if (position < lipSyncClip.samples)
        {
            lipSyncClip.GetData(audioSamples, position);
            float sum = 0;
            foreach (float sample in audioSamples)
            {
                sum += Mathf.Abs(sample);
            }
            return Mathf.Clamp01(sum / audioSamples.Length * 10);
        }
        return 0;
    }
}