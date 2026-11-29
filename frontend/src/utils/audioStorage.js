const DB_NAME = 'VoxFlowAudioDB';
const STORE_NAME = 'recordings';
const DB_VERSION = 1;

// Open or create IndexedDB database
const openAudioDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// Save audio recording
export const saveAudioRecording = async (recording) => {
  const db = await openAudioDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readwrite'
    );

    const store = transaction.objectStore(STORE_NAME);

    store.put(recording);

    transaction.oncomplete = () => {
      db.close();
      resolve(recording.id);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

// Get all saved audio recordings
export const getAudioRecordings = async () => {
  const db = await openAudioDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readonly'
    );

    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const recordings = request.result.sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );

      db.close();
      resolve(recordings);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

// Delete a saved audio recording
export const deleteAudioRecording = async (id) => {
  const db = await openAudioDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readwrite'
    );

    const store = transaction.objectStore(STORE_NAME);

    store.delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};