/**
 * DTO Interface class
 */
interface SessionDtoVariables {
  session_id?: string | null;
  access_token?: string | null;
  legacy_id?: number;
  name?: string | null;
  email?: string | null;
  app_path?: string | null;
  isDesk?: boolean;
  isError: boolean;
  errorCode?: number | null;
  errorMsg?: string | null;
}

export class SessionDto {
  session_id?: string | null;
  access_token?: string | null;
  legacy_id?: number;
  name?: string | null;
  email?: string | null;
  app_path?: string | null;
  isDesk?: boolean = false;
  isError: boolean = false;
  errorMsg?: string | null;
  errorCode?: number | null;

  /**
   * Using the dto interface we pass values to the DTO 
   * @param dtoVariable 
   */
  constructor(dtoVariable: SessionDtoVariables) {
    this.session_id = dtoVariable.session_id;
    this.access_token = dtoVariable.access_token;
    this.legacy_id = dtoVariable.legacy_id;
    this.name = dtoVariable.name;
    this.email = dtoVariable.email;
    this.app_path = dtoVariable.app_path;
    this.isDesk = dtoVariable.isDesk;
    this.errorCode = dtoVariable.errorCode;
    this.errorMsg = dtoVariable.errorMsg;
    this.isError = dtoVariable.isError;
  }
}
