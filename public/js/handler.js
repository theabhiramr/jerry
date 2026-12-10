// export const handler = async (event) => {
//   const { method, path, body } = event;
//   const url = new URL(path, "http://localhost");
//   const req = {
//     method,
//     url,
//     body: body ? JSON.parse(body) : undefined,
//     headers: event.headers,
//   };
