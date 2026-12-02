startSampling(data => chrome.runtime.sendMessage({kind: 'presence', data}, () => void chrome.runtime.lastError));
