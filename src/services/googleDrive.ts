export interface DriveFileResult {
  id: string;
  name: string;
  webViewLink: string;
  mimeType?: string;
}

async function grantPublicReadPermission(accessToken: string, fileId: string): Promise<void> {
  const permRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    },
  );

  if (!permRes.ok) {
    const errText = await permRes.text();
    throw new Error(`Google Drive शेअर परवानगी देता आली नाही: ${errText}`);
  }
}

export async function createShareableDriveFolder(
  accessToken: string,
  folderName: string,
): Promise<DriveFileResult> {
  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink,mimeType',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive फोल्डर तयार झाले नाही: ${errText}`);
  }

  const data = (await res.json()) as DriveFileResult;
  await grantPublicReadPermission(accessToken, data.id);

  return {
    id: data.id,
    name: data.name,
    webViewLink:
      data.webViewLink || `https://drive.google.com/drive/folders/${data.id}?usp=sharing`,
    mimeType: data.mimeType,
  };
}

export async function uploadFileToDrive(
  accessToken: string,
  file: File | Blob,
  parentFolderId?: string,
  overrideFileName?: string,
): Promise<DriveFileResult> {
  const fileName =
    overrideFileName || (file instanceof File ? file.name : `trendy-collection-${Date.now()}.json`);
  const metadata: {name: string; parents?: string[]} = {
    name: fileName,
  };
  if (parentFolderId) {
    metadata.parents = [parentFolderId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], {type: 'application/json'}),
  );
  form.append('file', file, fileName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,mimeType',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`फाइल Google Drive वर अपलोड झाली नाही: ${errText}`);
  }

  const data = (await res.json()) as DriveFileResult;
  await grantPublicReadPermission(accessToken, data.id);

  return {
    id: data.id,
    name: data.name,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view?usp=sharing`,
    mimeType: data.mimeType,
  };
}

export async function listAppDriveFiles(accessToken: string): Promise<DriveFileResult[]> {
  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?pageSize=12&orderBy=modifiedTime desc&fields=files(id,name,mimeType,webViewLink)&q=trashed=false',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!res.ok) {
    return [];
  }

  const data = (await res.json()) as {files?: DriveFileResult[]};
  return data.files || [];
}
