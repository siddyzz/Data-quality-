// import winston, { createLogger, format as winstonFormat } from "winston";
// import S3Transport from "winston-s3-transport";
// import { v4 as uuidv4 } from "uuid";
// import { format } from "date-fns";

// const logLevel = process.env.LOG_LEVEL ?? "info";

// const s3Transport = new S3Transport({
//   s3ClientConfig: {
//     region: "ap-south-1",
//     //endpoint: "https://s3.ap-northeast-2.amazonaws.com",
//   },
//   s3TransportConfig: {
//     bucket: "toray-srm-logs",
//     group: (logInfo) => {
//      // return logInfo?.message.userId "|| "anonymous";
//       return "";
//     },
//     bucketPath: (group = "default") => {
//       const date = new Date();
//       const timestamp = format(date, "yyyyMMdd"); 
//       const uuid = uuidv4();
//       return `logs/${group}/${timestamp}/${uuid}.log`; 
//     },
//   },
// });

// const logger = createLogger({
//   level: logLevel,
//   format: winstonFormat.combine(
//     winstonFormat.timestamp(),
//     winstonFormat.json()
//   ),
//   transports: [s3Transport],
// });
// export default logger;


import { createLogger, format, transports } from 'winston';
 
const logLevel = process.env.LOG_LEVEL || "info";
const logger = createLogger({
  level: logLevel,
  format: format.combine(
    format.timestamp(),
    format.json()
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/app.log' }),
  ],
});
 
export default logger;