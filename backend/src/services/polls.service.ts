import { pollsRepository } from "../repositories/polls.repository";

export const pollsService = {
  async getOverview() {
    // TODO: Implement polls business workflows and connect validated inputs.
    return pollsRepository.getOverview();
  }
};
